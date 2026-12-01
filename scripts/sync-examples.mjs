// Build-time reference capture only. JSDOM parses inert fragments; no source scripts run.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const catalog = JSON.parse(await read('src/docs/catalog.json'));
const { trees, supported } = JSON.parse(await read('src/docs/playground-trees.json'));
const exportsSource = await read('src/lib/index.ts');
const exported = [...exportsSource.matchAll(/export \{ default as (\w+) \}/g)].map((m) => m[1]);
const names = new Map(exported.map((name) => [name.toLowerCase(), name]));
const camel = (value) => value.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const propertyNames = new Map();
for (const keys of Object.values(supported))
  for (const key of keys) propertyNames.set(key.toLowerCase(), key);
for (const entry of catalog)
  for (const prop of entry.props) propertyNames.set(prop.name.toLowerCase(), prop.name);
const booleans = new Set([
  'selected',
  'disabled',
  'checked',
  'multiple',
  'defaultSelected',
  'defaultChecked',
  'loading',
  'required',
  'readOnly',
  'open',
  'allowAlpha',
]);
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
const files = await readdir(new URL('docs/reference/', root));

function parseExamples(markdown) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => /^##\s+Examples\s*$/i.test(line));
  const examples = [];
  let title = 'Basic usage';
  let description = [];
  for (let i = start < 0 ? 0 : start + 1; i < lines.length; i++) {
    const line = lines[i];
    // Shopify emits level-two "html" headings *inside* the Examples region.
    if (start >= 0 && /^##\s+/.test(line) && !/^##\s+html\s*$/i.test(line)) break;
    const heading = line.match(/^###\s+(.+)/);
    if (heading) {
      title = heading[1].trim();
      description = [];
      continue;
    }
    const fence = line.match(/^\s*(`{3,}|~{3,})html\s*$/i);
    if (fence) {
      const html = [];
      while (++i < lines.length && !lines[i].trim().startsWith(fence[1])) html.push(lines[i]);
      if (html.join('\n').trim())
        examples.push({
          title,
          description: description.join('\n').trim(),
          html: html.join('\n'),
        });
      description = [];
    } else if (/^\s*(`{3,}|~{3,})/.test(line)) {
      const marker = line.trim().match(/^(`{3,}|~{3,})/)[1];
      while (++i < lines.length && !lines[i].trim().startsWith(marker)) {
        /* skip non-HTML */
      }
    } else if (!/^#{1,2}\s/.test(line)) description.push(line);
  }
  return { examples, hasExamplesRegion: start >= 0 };
}

function convertHTML(html) {
  const fragment = JSDOM.fragment(html);
  const warnings = new Set();
  const unsupportedTags = new Set();
  const unsupportedProps = new Map();
  function convert(node) {
    if (node.nodeType === 3)
      return node.textContent.trim() ? [node.textContent.replace(/\s+/g, ' ')] : [];
    if (node.nodeType !== 1) return [];
    const tag = node.localName;
    if (['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta'].includes(tag)) {
      unsupportedTags.add(tag);
      warnings.add(`Removed inert/unsafe element <${tag}> and its contents.`);
      return [];
    }
    const children = [...node.childNodes].flatMap(convert);
    const native = {
      p: 'Paragraph',
      span: 'Text',
      div: 'Box',
      form: 'Box',
      button: 'Button',
      option: 'Option',
      optgroup: 'OptionGroup',
    };
    const name = tag.startsWith('s-') ? names.get(tag.slice(2).replaceAll('-', '')) : native[tag];
    if (!name || !names.has(name.toLowerCase())) {
      unsupportedTags.add(tag);
      warnings.add(`Unsupported element <${tag}> was unwrapped.`);
      return children;
    }
    if (tag === 'form') {
      unsupportedTags.add(tag);
      warnings.add('Native <form> mapped to Box; form submission behavior is not reproduced.');
    }
    const props = {};
    for (const attr of node.attributes) {
      if (attr.name === 'slot') continue;
      const key = propertyNames.get(attr.name.toLowerCase()) ?? camel(attr.name);
      const record = () =>
        unsupportedProps.set(`${tag}.${attr.name}`, { tag, name: attr.name, value: attr.value });
      if (/^(?:class|style|__proto__|constructor|prototype|on.*)$/i.test(attr.name)) {
        record();
        continue;
      }
      // IDs are intentionally retained for the renderer to namespace together with references.
      if (key === 'id') {
        if (/^[A-Za-z][\w:.-]*$/.test(attr.value)) props.id = attr.value;
        else {
          record();
          warnings.add('Dropped invalid element ID.');
        }
        continue;
      }
      if (!supported[name]?.includes(key)) {
        record();
        continue;
      }
      if (['commandFor', 'interestFor'].includes(key) && !/^[A-Za-z][\w:.-]*$/.test(attr.value)) {
        record();
        warnings.add(`Dropped invalid ${key} reference.`);
        continue;
      }
      if (
        ['href', 'src'].includes(key) &&
        /^\s*(?:javascript|vbscript|data):/i.test(
          [...attr.value].filter((character) => character.charCodeAt(0) > 32).join(''),
        )
      ) {
        record();
        warnings.add(`Dropped unsafe ${key} URL.`);
        continue;
      }
      const type = catalog
        .find((entry) => entry.name === name)
        ?.props.find((prop) => prop.name === key)?.type;
      let value = attr.value;
      if (type === 'boolean' || booleans.has(key)) value = value !== 'false';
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
    else if (slot) warnings.add(`Dropped invalid slot ${JSON.stringify(slot)}.`);
    return [result];
  }
  const nodes = [...fragment.childNodes].flatMap(convert);
  if (unsupportedProps.size)
    warnings.add('Unsupported or unsafe attributes were omitted; see unsupportedProps.');
  return {
    nodes,
    warnings: [...warnings],
    unsupportedTags: [...unsupportedTags].sort(),
    unsupportedProps: [...unsupportedProps.values()],
  };
}

async function fetchMarkdown(source) {
  const response = await fetch(source, {
    signal: AbortSignal.timeout(20000),
    headers: { Accept: 'text/markdown' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const markdown = await response.text();
  if (/^\s*<!doctype html/i.test(markdown)) throw new Error('Received HTML instead of Markdown');
  return markdown;
}

async function capture(entry) {
  if (entry.source?.startsWith('#')) {
    const previous = JSON.parse(
      await readFile(new URL('src/docs/reference-examples.json', root), 'utf8'),
    );
    return previous.entries.find((item) => item.name === entry.name);
  }
  let source = `${entry.source}.md`;
  let status = 'captured';
  let parsed;
  const warnings = [];
  try {
    parsed = parseExamples(await fetchMarkdown(source));
  } catch (error) {
    warnings.push(`Live Markdown unavailable: ${error.message}.`);
  }
  if (!parsed?.examples.length && entry.name === 'URLField') {
    source = 'https://shopify.dev/docs/api/app-home/latest/web-components/forms/url-field.md';
    status = 'fallback';
    warnings.push(
      'Fallback: catalog URLField URL is invalid; tried the official forms/url-field.md spelling.',
    );
    try {
      parsed = parseExamples(await fetchMarkdown(source));
    } catch (error) {
      warnings.push(`Corrected URL unavailable: ${error.message}.`);
    }
  }
  if (!parsed?.examples.length) {
    const file = files.find((file) => file.endsWith(`-${entry.slug}.md`));
    if (file) {
      const local = parseExamples(await read(`docs/reference/${file}`));
      if (local.examples.length) {
        parsed = local;
        source = `docs/reference/${file}`;
        status = 'local';
        warnings.push(
          'Fallback source: checked-in reference Markdown, not a successful live capture.',
        );
      }
    }
  }
  if (parsed && !parsed.hasExamplesRegion)
    warnings.push(
      'No Examples region: collected alternative HTML usage fences from the reference document.',
    );
  const examples = (parsed?.examples ?? [])
    .map((example) => {
      const converted = convertHTML(example.html);
      return {
        ...example,
        source,
        status,
        ...converted,
        warnings: [...warnings, ...converted.warnings],
      };
    })
    .filter((example) => example.nodes.length);
  if (!examples.length) {
    status = 'fallback';
    const tree = structuredClone(
      trees[entry.name] ?? { name: entry.name, props: {}, children: [] },
    );
    if (entry.name === 'URLField')
      tree.props = { label: 'Website', defaultValue: 'https://example.com' };
    examples.push({
      title: 'Basic usage',
      description: 'Explicit local baseline; no usable upstream example was available.',
      html: '',
      source,
      status,
      nodes: [tree],
      warnings: [
        ...warnings,
        'Fallback: local baseline playground tree; not captured from upstream.',
      ],
      unsupportedTags: [],
      unsupportedProps: [],
    });
  }
  // Stretch the labeled progress composition; block Stack otherwise aligns children to start.
  if (entry.name === 'Progress') {
    for (const example of examples) {
      const stack = example.nodes[0];
      if (
        stack?.name === 'Stack' &&
        stack.children.some((child) => typeof child !== 'string' && child.props?.tone === 'info')
      )
        Object.assign(stack.props, { inlineSize: '130px', alignItems: 'stretch' });
    }
    const labeled = examples.find((example) => example.title === 'Pair progress with a label');
    if (labeled?.nodes[0]?.name === 'Stack')
      Object.assign(labeled.nodes[0].props, {
        inlineSize: '100%',
        alignItems: 'stretch',
        gap: 'small',
      });
  }
  return { name: entry.name, slug: entry.slug, source, status, warnings, examples };
}

// A fixed four-worker pool bounds all network requests, including fallback attempts.
const entries = Array.from({ length: catalog.length });
let cursor = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (cursor < catalog.length) {
      const index = cursor++;
      entries[index] = await capture(catalog[index]);
      console.log(
        `${entries[index].name}: ${entries[index].examples.length} examples (${entries[index].status})`,
      );
    }
  }),
);
if (entries.length !== catalog.length || entries.some((entry) => !entry.examples.length))
  throw new Error('Expected all 50 components to have examples');
await writeFile(
  new URL('src/docs/reference-examples.json', root),
  `${JSON.stringify({ entries }, null, 2)}\n`,
);
console.log(
  `Generated ${entries.reduce((count, entry) => count + entry.examples.length, 0)} examples for ${entries.length} components.`,
);
