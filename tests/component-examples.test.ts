import { describe, expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import reference from '../src/docs/reference-examples.json';
import catalog from '../src/docs/catalog.json';
import { exampleSource } from '../src/docs/example-source';
import type { PreviewNode } from '../src/docs/playground-model';

describe('component examples', () => {
  it('provides named previews for all 50 components', () => {
    expect(reference.entries).toHaveLength(52);
    for (const component of catalog) {
      const entry = reference.entries.find((entry) => entry.name === component.name);
      expect(entry?.examples.length, component.name).toBeGreaterThan(0);
      for (const example of entry!.examples) {
        expect(example.title).not.toBe('');
        expect(example.nodes.length).toBeGreaterThan(0);
      }
    }
  });
  it('generates compilable Svelte for every reference example', () => {
    for (const entry of reference.entries)
      for (const example of entry.examples) {
        const source = exampleSource(example.nodes as PreviewNode[]);
        expect(
          () => compile(source, { generate: 'client' }),
          `${entry.name}: ${example.title}`,
        ).not.toThrow();
        expect(source.match(/<script/g)).toHaveLength(1);
      }
  });
  it('retains command target identifiers in copied examples', () => {
    const source = exampleSource([
      { name: 'Button', props: { commandFor: 'example-modal' }, children: ['Open'] },
      { name: 'Modal', props: { id: 'example-modal', heading: 'Example' }, children: ['Content'] },
    ]);
    expect(source).toContain('id={"example-modal"}');
    expect(source).toContain('commandFor={"example-modal"}');
  });
});
