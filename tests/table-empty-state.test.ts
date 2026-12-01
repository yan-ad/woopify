import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
import examples from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('renders EmptyState in a valid full-width row inside TableBody', () => {
  const example = examples.entries
    .find((e) => e.name === 'EmptyState')!
    .examples.find((e) => e.title === 'Show an empty state inside a table')!;
  const { container, getByRole } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  expect(container.querySelector('tbody > div')).toBeNull();
  const cell = container.querySelector('tbody > tr.empty-state-row > td')!;
  expect(cell).toHaveAttribute('colspan', '3');
  expect(cell.querySelector('.empty-state')).not.toBeNull();
  expect(getByRole('heading', { name: 'No customers match those filters' })).toBeInTheDocument();
});
