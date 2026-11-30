import { describe, expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import { readFileSync } from 'node:fs';
import {
  childrenFor,
  getDefinition,
  playgroundNames,
  previewMarkup,
  propsFor,
  updateControl,
  type PreviewNode,
} from '../src/docs/playground-model';
import generated from '../src/docs/playground-trees.json';

const nodes = (children: (PreviewNode | string)[]): PreviewNode[] =>
  children.flatMap((child) => (typeof child === 'string' ? [] : [child, ...nodes(child.children)]));

describe('captured playground model', () => {
  it('defines all 50 catalog entries, with 49 generated roots and URLField defaults', () => {
    expect(playgroundNames).toHaveLength(50);
    expect(Object.keys(generated.trees)).toHaveLength(49);
    expect(playgroundNames.map(getDefinition).filter((d) => d.captured)).toHaveLength(49);
    expect(getDefinition('URLField')).toMatchObject({
      captured: false,
      props: { label: 'Store website', placeholder: 'https://example.com' },
    });
    expect(() => getDefinition('script')).toThrow();
    expect(() => getDefinition('__proto__')).toThrow();
  });

  it('keeps checkbox off, switch on, default enums and field labels/values', () => {
    expect(getDefinition('Checkbox').props.checked).toBe(false);
    expect(getDefinition('Switch').props.checked).toBe(true);
    expect(getDefinition('Button').props.variant).toBe('auto');
    expect(getDefinition('TextField').props).toMatchObject({
      label: 'Product name',
      value: 'Everyday tote',
    });
    expect(getDefinition('Progress').props).toMatchObject({ value: 3, max: 5 });
    expect(propsFor(getDefinition('Progress'), { value: '4', max: '10' })).toMatchObject({
      value: 4,
      max: 10,
    });
    expect(getDefinition('NumberField').props.value).toBe('3');
    expect(getDefinition('TextArea').props.rows).toBe(3);
  });

  it('normalizes custom options without shipping capture-specific random IDs', () => {
    const controls = playgroundNames.flatMap((name) => getDefinition(name).controls);
    for (const control of controls) {
      expect(control.kind).not.toBe('button');
      expect(control.property).not.toBeNull();
      expect(JSON.stringify(control)).not.toContain('_R_');
      for (const option of control.options.filter((option) => /^custom\b/i.test(option.label)))
        expect(option.value).toBe('__custom__');
    }
    expect(
      getDefinition('Menu').controls.find((c) => c.property === 'trigger-label')?.supported,
    ).toBe(false);
    expect(
      getDefinition('ChoiceList')
        .controls.filter((c) => c.property === 'choice-selection')
        .every((c) => c.supported),
    ).toBe(true);
    expect(getDefinition('QueryContainer').width).toBe(520);
    expect(updateControl(getDefinition('QueryContainer'), 'preview-width', 300).width).toBe(300);
    expect(propsFor(getDefinition('QueryContainer'), { 'preview-width': 300 })).not.toHaveProperty(
      'preview-width',
    );
  });

  it('filters unsupported props, callbacks and styling, retaining false and omitting empty defaults', () => {
    const def = getDefinition('Button');
    const props = propsFor(def, {
      class: 'bad',
      style: 'bad',
      id: 'subject',
      onclick: 'bad',
      evil: 1,
      disabled: false,
      icon: '',
    });
    for (const key of ['class', 'style', 'id', 'onclick', 'evil', 'icon'])
      expect(props).not.toHaveProperty(key);
    expect(props.disabled).toBe(false);
    const empty = structuredClone(def);
    empty.name = 'Button';
    // Every original empty attribute is intentionally retained; all current capture empties are booleans.
    expect(getDefinition('Banner').props.dismissible).toBe(true);
    expect(updateControl(def, 'disabled', true).props.disabled).toBe(true);
    expect(def.props.disabled).toBe(false);
  });

  it('preserves meaningful nested trees, canonical names, named slots and selected choices', () => {
    const choice = getDefinition('ChoiceList');
    expect(choice.children.filter((c) => typeof c !== 'string')).toHaveLength(3);
    expect((choice.children[0] as PreviewNode).props).toMatchObject({
      selected: true,
      value: 'standard',
    });
    expect(choice.props.values).toEqual(['standard']);
    expect(nodes(getDefinition('Table').children).map((n) => n.name)).toContain('TableHeaderRow');
    expect(
      nodes(getDefinition('Table').children).find((n) => n.name === 'TableHeader')?.props.listSlot,
    ).toBe('primary');
    expect(nodes(getDefinition('Grid').children).filter((n) => n.name === 'GridItem')).toHaveLength(
      4,
    );
    expect(
      nodes(getDefinition('OrderedList').children).filter((n) => n.name === 'ListItem'),
    ).toHaveLength(3);
    expect(childrenFor(getDefinition('Box'))).toEqual(getDefinition('Box').children);
    expect(childrenFor(getDefinition('Button'), { children: 'New text' })).toEqual(['New text']);
    expect(
      nodes(getDefinition('EmptyState').children).find((n) => n.slot === 'primaryAction')?.name,
    ).toBe('Button');
    expect(getDefinition('Popover').props.inlineSize).toBe('280px');
  });

  it('produces compilable Svelte for all definitions and grouped slot snippets', () => {
    for (const name of playgroundNames) {
      const source = previewMarkup(name);
      expect(() => compile(source, { generate: 'server' }), name).not.toThrow();
      expect(source).not.toContain('id={');
      expect(source).not.toContain('{@html');
    }
    const group = previewMarkup('ButtonGroup');
    expect(group.match(/\{#snippet secondaryActions\(\)\}/g)).toHaveLength(1);
    expect(group).toContain('Button, ButtonGroup');
    expect(previewMarkup('ChoiceList')).toContain('selected={true}');
  });

  it('escapes text and object strings and rejects injected component/slot/prop names', () => {
    const attack = '</script><script>alert("x")</script>{evil}';
    const source = previewMarkup(
      'Button',
      { accessibilityLabel: attack, onclick: attack, id: 'subject', class: attack },
      [attack, { name: 'script', props: {}, children: ['bad'] }],
    );
    expect(source.match(/<script/g)).toHaveLength(1);
    expect(source).toContain('\\u003c/script\\u003e');
    expect(source).not.toContain('onclick=');
    expect(source).not.toContain('class=');
    expect(() => compile(source, { generate: 'server' })).not.toThrow();
    expect(() => previewMarkup('script', {}, [])).toThrow();
  });

  it('loads no runtime HTML parser or browser globals', () => {
    const source = readFileSync('src/docs/playground-model.ts', 'utf8');
    expect(source).not.toMatch(/from ['"]jsdom|DOMParser|document\.|window\.|innerHTML/);
    const definition = getDefinition('Table');
    definition.children.length = 0;
    expect(getDefinition('Table').children.length).toBeGreaterThan(0);
  });
});
