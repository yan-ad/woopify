import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
import reference from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('preserves actual links, disabled semantics and the downloadable report in the mixed menu', () => {
  const example = reference.entries
    .find((e) => e.name === 'Menu')!
    .examples.find((e) => e.title === 'Add links and disabled items to a menu')!;
  const { getByRole } = render(ExampleCard, {
    index: 0,
    example: { ...example, nodes: example.nodes as PreviewNode[] },
  });
  expect(getByRole('link', { name: 'View product page', hidden: true })).toHaveAttribute(
    'href',
    '#overview',
  );
  expect(getByRole('button', { name: 'Unavailable action', hidden: true })).toBeDisabled();
  const download = getByRole('link', { name: 'Download report', hidden: true });
  expect(download).toHaveAttribute('download', 'report.csv');
  expect(download).toHaveAttribute('href', '/examples/report.csv');
});
