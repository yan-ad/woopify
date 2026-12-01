// Build-time only: never import jsdom or component source into the SSR model.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = new URL('../', import.meta.url);
const read = async (path) => readFile(new URL(path, root), 'utf8');
const catalog = JSON.parse(await read('src/docs/catalog.json'));
const reference = JSON.parse(await read('src/docs/reference-playgrounds.json'));
const index = await read('src/lib/index.ts');
const supported = {};
const globalNames = new Map();
const blocked = /^(?:id|slot|class|style|__proto__|constructor|prototype|on.*)$/i;
const camel = (value) => value.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const fieldSource = await read('src/lib/components/forms/props.ts');
const interfaceKeys = (name) => {
  const body =
    fieldSource.match(new RegExp(`export interface ${name}[^\\{]*\\{([\\s\\S]*?)\\n\\}`))?.[1] ??
    '';
  return [...body.matchAll(/^\s+(\w+)\??:/gm)].map((m) => m[1]);
};
const base = interfaceKeys('BaseProps');
const field = [...base, ...interfaceKeys('FieldProps')];
for (const match of index.matchAll(/export \{ default as (\w+) \} from '(.+?\.svelte)'/g)) {
  const [, name, relative] = match;
  const source = await read(`src/lib/${relative.replace(/^\.\//, '')}`);
  const declaration = source.match(/let\s*\{([\s\S]*?)\}\s*:[\s\S]*?=\s*\$props\(\)/)?.[0] ?? '';
  const destructured = declaration.slice(declaration.indexOf('{') + 1, declaration.indexOf('}:'));
  const keys = [...destructured.matchAll(/^\s*(\w+)\s*(?:=|,|$)/gm)].map((m) => m[1]);
  if (/\bFieldProps\b/.test(declaration)) keys.push(...field);
  else if (/\bBaseProps\b/.test(declaration)) keys.push(...base);
  keys.push(...(catalog.find((entry) => entry.name === name)?.actual ?? []));
  supported[name] = [...new Set(keys)]
    .filter(
      (key) =>
        !blocked.test(key) &&
        !(name === 'DatePicker' && ['label', 'labelAccessibilityVisibility'].includes(key)),
    )
    .sort();
  for (const key of supported[name]) globalNames.set(key.toLowerCase(), key);
}
for (const entry of catalog)
  for (const prop of entry.props) globalNames.set(prop.name.toLowerCase(), prop.name);
globalNames.set('listslot', 'listSlot');
const names = new Map(Object.keys(supported).map((name) => [name.toLowerCase(), name]));
const numeric = new Set([
  'max',
  'min',
  'rows',
  'maxLength',
  'minLength',
  'level',
  'lineClamp',
  'step',
]);
const booleans = new Set(['selected', 'disabled', 'checked', 'multiple', 'defaultSelected']);
const trees = {};
for (const entry of reference.entries) {
  if (entry.status !== 'captured') continue;
  const fragment = JSDOM.fragment(entry.playground.subject.outerHTML);
  function convert(node) {
    if (node.nodeType === 3)
      return node.textContent.trim() ? [node.textContent.replace(/\s+/g, ' ')] : [];
    if (node.nodeType !== 1) return [];
    const tag = node.localName;
    if (['script', 'style', 'iframe', 'object', 'embed'].includes(tag)) return [];
    const children = [...node.childNodes].flatMap(convert);
    const name = tag.startsWith('s-')
      ? names.get(tag.slice(2).replaceAll('-', ''))
      : { p: 'Paragraph', span: 'Text', div: 'Box' }[tag];
    if (!name) return children;
    const controls = entry.playground.controls;
    const props = {};
    for (const attr of node.attributes) {
      if (blocked.test(attr.name)) continue;
      const key = globalNames.get(attr.name.toLowerCase()) ?? camel(attr.name);
      if (!supported[name]?.includes(key)) continue;
      const type = catalog
        .find((item) => item.name === name)
        ?.props.find((p) => p.name === key)?.type;
      const checkbox =
        name === entry.name && controls.some((c) => c.property === key && c.kind === 'checkbox');
      let value = attr.value;
      if (checkbox || type === 'boolean' || booleans.has(key)) value = value !== 'false';
      else if (
        (numeric.has(key) || type === 'number' || (name === 'Progress' && key === 'value')) &&
        value !== '' &&
        Number.isFinite(Number(value))
      )
        value = Number(value);
      props[key] = value;
    }
    const result = { name, props, children };
    const slot = node.getAttribute('slot');
    if (slot && /^[a-z][a-z0-9-]*$/i.test(slot)) result.slot = camel(slot);
    return [result];
  }
  const [tree] = [...fragment.childNodes].flatMap(convert);
  if (tree?.name !== entry.name) throw new Error(`Missing root for ${entry.name}`);
  trees[entry.name] = tree;
}
const previous = JSON.parse(await read('src/docs/playground-trees.json'));
for (const entry of catalog.filter((entry) => entry.source?.startsWith('#'))) {
  if (previous.trees[entry.name]) trees[entry.name] = previous.trees[entry.name];
}

await writeFile(
  fileURLToPath(new URL('src/docs/playground-trees.json', root)),
  JSON.stringify({ trees, supported }, null, 2) + '\n',
);
console.log(`Generated ${Object.keys(trees).length} safe playground trees.`);
