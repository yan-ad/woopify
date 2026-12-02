import reference from './reference-playgrounds.json';
import catalog from './catalog.json';
import generated from './playground-trees.json';
import { defaults, labels } from './examples';

export interface ReferenceControl {
  order: number;
  property: string | null;
  label: string;
  tag: string;
  kind: string;
  options: { label: string; value: string; selected: boolean; disabled: boolean }[];
  value: string;
  checked: boolean | null;
  min: string | null;
  max: string | null;
  step: string | null;
  disabled: boolean;
  supported: boolean;
}

export interface PreviewNode {
  name: string;
  props: Record<string, unknown>;
  children: (PreviewNode | string)[];
  slot?: string;
}

export interface PlaygroundDefinition {
  name: string;
  controls: ReferenceControl[];
  props: Record<string, unknown>;
  children: (PreviewNode | string)[];
  width: number;
  captured: boolean;
}

const trees = generated.trees as Record<string, PreviewNode>;
const supported = {
  ...generated.supported,
  Banner: [...(generated.supported.Banner ?? []), 'icon'],
} as Record<string, string[]>;
const forbidden = /^(?:id|slot|class|style|__proto__|constructor|prototype|on.*)$/i;
const numeric = new Set([
  'min',
  'max',
  'rows',
  'maxLength',
  'minLength',
  'level',
  'lineClamp',
  'step',
]);
const validName = (name: string) => Object.hasOwn(supported, name);
const validProp = (name: string, key: string) =>
  !forbidden.test(key) && key !== 'children' && supported[name]?.includes(key);
const customOption = (label: string) => /^custom\b/i.test(label.trim());

function typed(name: string, key: string, value: unknown, kind?: string): unknown {
  const type = catalog
    .find((entry) => entry.name === name)
    ?.props.find((p) => p.name === key)?.type;
  if (kind === 'checkbox' || type === 'boolean' || ['checked', 'selected'].includes(key))
    return value === true || value === '' || value === 'true';
  if (
    value !== '' &&
    (kind === 'number' ||
      numeric.has(key) ||
      type === 'number' ||
      (name === 'Progress' && key === 'value'))
  ) {
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
  }
  return value;
}

/** All 50 catalog names, including the uncaptured URLField fallback. */
export const playgroundNames = catalog.map((entry) => entry.name);

/** Return a fresh, serializable definition; parsing HTML is exclusively a build step. */
export function getDefinition(name: string): PlaygroundDefinition {
  if (!playgroundNames.includes(name) || !validName(name))
    throw new Error(`Unknown playground: ${name}`);
  const capture = reference.entries.find((entry) => entry.name === name);
  const tree = trees[name];
  const controls: ReferenceControl[] = (capture?.playground?.controls ?? [])
    .filter((control) => control.property !== null && control.kind !== 'button')
    .map((control) => {
      const options = control.options.map((option) => ({
        ...option,
        value: customOption(option.label) ? '__custom__' : option.value,
      }));
      const custom = control.options.some(
        (option) => customOption(option.label) && option.value === control.value,
      );
      return {
        ...control,
        options,
        value: custom ? '__custom__' : control.value,
        supported:
          control.property === 'preview-width' ||
          control.property === 'choice-selection' ||
          control.property === 'trigger-label' ||
          /^(list-item|table-header)-\d+$/.test(control.property ?? '') ||
          (control.property === 'children' && supported[name]?.includes('children')) ||
          Boolean(control.property && validProp(name, control.property)),
      };
    });
  const definition: PlaygroundDefinition = {
    name,
    controls,
    props: structuredClone(tree?.props ?? defaults[name] ?? {}),
    children: structuredClone(tree?.children ?? (labels[name] ? [labels[name]] : [])),
    width: Number(
      controls.find((control) => control.property === 'preview-width')?.value ??
        capture?.playground?.container.boundingWidth ??
        320,
    ),
    captured: Boolean(tree),
  };
  if (!tree) {
    definition.controls = [
      'label',
      'value',
      'placeholder',
      'details',
      'error',
      'disabled',
      'readOnly',
      'required',
    ].map((property, order) => ({
      order,
      property,
      label: property,
      tag: 'input',
      kind: ['disabled', 'readOnly', 'required'].includes(property) ? 'checkbox' : 'text',
      options: [],
      value: String(definition.props[property] ?? ''),
      checked: false,
      min: null,
      max: null,
      step: null,
      disabled: false,
      supported: true,
    }));
  }
  if (name === 'Banner' && !definition.controls.some((control) => control.property === 'icon')) {
    definition.controls.push({
      order: definition.controls.length,
      property: 'icon',
      label: 'icon',
      tag: 'select',
      kind: 'select',
      options: ['', 'info', 'check-circle', 'alert-circle', 'package', 'search'].map((value) => ({
        value,
        label: value || '(default)',
        selected: false,
        disabled: false,
      })),
      value: '',
      checked: false,
      min: null,
      max: null,
      step: null,
      disabled: false,
      supported: true,
    });
  }
  if (name === 'Badge' || name === 'Banner') {
    const tone = definition.controls.find((control) => control.property === 'tone');
    const extra = [
      'primary',
      'purple',
      'violet',
      'indigo',
      'blue',
      'cyan',
      'teal',
      'green',
      'lime',
      'yellow',
      'orange',
      'red',
      'pink',
      'gray',
    ];
    for (const value of extra)
      if (tone && !tone.options.some((option) => option.value === value))
        tone.options.push({ value, label: value, disabled: false, selected: false });
  }
  definition.props = propsFor(definition);
  // selected Choice children are retained, while the parent value makes SSR selection deterministic.
  if (name === 'ChoiceList') {
    const selected = definition.children.filter(
      (child): child is PreviewNode =>
        typeof child !== 'string' && child.name === 'Choice' && child.props.selected === true,
    );
    if (selected.length) definition.props.values = selected.map((child) => child.props.value);
  }
  return definition;
}

/** Resolve only supported controls/props; false is deliberate and empty defaults are omitted. */
export function propsFor(
  definition: PlaygroundDefinition,
  values: Record<string, unknown> = {},
): Record<string, unknown> {
  const original = trees[definition.name]?.props ?? defaults[definition.name] ?? {};
  const result: Record<string, unknown> = {};
  const controls = new Map<string, ReferenceControl>();
  for (const control of definition.controls) {
    if (control.property && control.supported && !controls.has(control.property))
      controls.set(control.property, control);
  }
  const candidates: Record<string, unknown> = { ...definition.props };
  for (const [key, control] of controls) {
    const value = control.kind === 'checkbox' ? control.checked : control.value;
    if (value !== '__custom__') candidates[key] = value;
  }
  Object.assign(candidates, values);
  for (const [key, raw] of Object.entries(candidates)) {
    if (
      !validProp(definition.name, key) ||
      raw == null ||
      raw === '__custom__' ||
      typeof raw === 'function'
    )
      continue;
    if (raw === '' && original[key] !== '') continue;
    const value = typed(definition.name, key, raw, controls.get(key)?.kind);
    if (value !== undefined) result[key] = value;
  }
  return result;
}

/** Changing text replaces children only when explicitly requested, never on initial hydration. */
export function childrenFor(
  definition: PlaygroundDefinition,
  values: Record<string, unknown> = {},
): (PreviewNode | string)[] {
  if (
    Object.hasOwn(values, 'children') &&
    definition.controls.some((c) => c.property === 'children' && c.supported)
  )
    return [String(values.children ?? '')];
  const children = structuredClone(definition.children);
  for (const [key, value] of Object.entries(values)) {
    const item = key.match(/^list-item-(\d+)$/);
    if (item) {
      const node = children.filter(
        (child): child is PreviewNode => typeof child !== 'string' && child.name === 'ListItem',
      )[Number(item[1]) - 1];
      if (node) node.children = [String(value ?? '')];
    }
    const header = key.match(/^table-header-(\d+)$/);
    if (header) {
      const row = children.find(
        (child): child is PreviewNode =>
          typeof child !== 'string' && child.name === 'TableHeaderRow',
      );
      const node = row?.children[Number(header[1]) - 1];
      if (node && typeof node !== 'string') node.children = [String(value ?? '')];
    }
  }
  return children;
}

/** Immutable convenience for a single UI edit (width is never passed to a component). */
export function updateControl(
  definition: PlaygroundDefinition,
  property: string,
  value: unknown,
): PlaygroundDefinition {
  const next = structuredClone(definition);
  for (const control of next.controls) {
    if (control.property !== property || !control.supported) continue;
    if (control.kind === 'checkbox')
      control.checked = typed(next.name, property, value, 'checkbox') as boolean;
    else control.value = String(value ?? '');
  }
  next.props = propsFor(next, { [property]: value });
  next.children = childrenFor(next, { [property]: value });
  if (property === 'preview-width' && Number.isFinite(Number(value))) {
    const control = next.controls.find((c) => c.property === property);
    next.width = Math.min(
      Number(control?.max ?? Infinity),
      Math.max(Number(control?.min ?? 0), Number(value)),
    );
  }
  return next;
}

// Expressions, not literal HTML, protect braces, quotes, markup, and closing script tags.
function expression(value: unknown): string | undefined {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol')
    return undefined;
  const json = JSON.stringify(value, (key, item) =>
    forbidden.test(key) || typeof item === 'function' ? undefined : item,
  );
  return json
    ?.replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Generate safe Svelte 5 source, including grouped snippets for captured named slots. */
export function previewMarkup(
  name: string,
  props: Record<string, unknown> = getDefinition(name).props,
  children: (PreviewNode | string)[] = getDefinition(name).children,
  preserveIdentifiers = false,
): string {
  if (!validName(name)) throw new Error(`Unknown component: ${name}`);
  const imports = new Set<string>();
  function render(node: PreviewNode | string, depth: number): string {
    const pad = '  '.repeat(depth);
    if (typeof node === 'string') return `${pad}{${expression(node)}}`;
    if (!validName(node.name)) return '';
    imports.add(node.name);
    const attrs = Object.entries(node.props)
      .flatMap(([key, value]) => {
        if (!validProp(node.name, key) && !(preserveIdentifiers && key === 'id')) return [];
        const encoded = expression(typed(node.name, key, value));
        return encoded === undefined ? [] : [` ${key}={${encoded}}`];
      })
      .join('');
    if (!node.children.length) return `${pad}<${node.name}${attrs} />`;
    const body: string[] = [];
    const slots = new Map<string, PreviewNode[]>();
    for (const child of node.children) {
      if (typeof child !== 'string' && child.slot) {
        if (
          /^[a-zA-Z][a-zA-Z0-9]*$/.test(child.slot) &&
          supported[node.name]?.includes(child.slot) &&
          !forbidden.test(child.slot)
        ) {
          const group = slots.get(child.slot) ?? [];
          group.push(child);
          slots.set(child.slot, group);
        }
      } else body.push(render(child, depth + 1));
    }
    for (const [slot, nodes] of slots) {
      body.push(`${pad}  {#snippet ${slot}()}`);
      body.push(...nodes.map((child) => render(child, depth + 2)));
      body.push(`${pad}  {/snippet}`);
    }
    return `${pad}<${node.name}${attrs}>\n${body.filter(Boolean).join('\n')}\n${pad}</${node.name}>`;
  }
  const markup = render({ name, props, children }, 0);
  return `<script lang="ts">\n  import { ${[...imports].sort().join(', ')} } from '@yan-ad/woopify';\n</script>\n\n${markup}`;
}
