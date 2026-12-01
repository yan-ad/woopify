import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
import examples from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('maps each list record to its header labels and list slots', () => {
  const example = examples.entries
    .find((e) => e.name === 'Table')!
    .examples.find((e) => e.title === 'Display data in list format')!;
  const { container } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  const rows = [...container.querySelectorAll('tbody tr')];
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    expect([...row.children].map((cell) => (cell as HTMLElement).dataset.listSlot)).toEqual([
      'kicker',
      'primary',
      'secondary',
      'inline',
      'labeled',
      'labeled',
    ]);
    expect((row.children[4] as HTMLElement).dataset.label).toBe('Orders');
    expect((row.children[5] as HTMLElement).dataset.label).toBe('Total spent');
  }
});
it('retains data and accessible loading feedback while fetching', () => {
  const example = examples.entries
    .find((e) => e.name === 'Table')!
    .examples.find((e) => e.title === 'Show a loading state while fetching data')!;
  const { container, getByRole, getByText } = render(PreviewTree, {
    node: example.nodes[0] as PreviewNode,
  });
  expect(container.querySelector('table')).toHaveAttribute('aria-busy', 'true');
  expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
  expect(getByText('Water bottle')).toBeInTheDocument();
  expect(getByRole('status')).toHaveTextContent('Loading results…');
  expect(getByRole('status')).toHaveClass('loading');
});
it('renders icon-only pagination with accessible labels and busy-state disabling', async () => {
  const { default: Table } = await import('../src/lib/components/layout/Table.svelte');
  const { fireEvent } = await import('@testing-library/svelte');
  let next = 0,
    previous = 0;
  const { getByRole, rerender } = render(Table, {
    paginate: true,
    hasNextPage: true,
    hasPreviousPage: true,
    onnextpage: () => next++,
    onpreviouspage: () => previous++,
  });
  const nextButton = getByRole('button', { name: 'Next' });
  const previousButton = getByRole('button', { name: 'Previous' });
  expect(nextButton.textContent?.trim()).toBe('');
  expect(nextButton).toHaveAttribute('data-variant', 'tertiary');
  expect(previousButton).toHaveAttribute('data-variant', 'tertiary');
  expect(nextButton).toHaveAttribute('data-icon-only', 'true');
  expect(nextButton.querySelector('svg')).not.toBeNull();
  expect(previousButton.querySelector('svg')).not.toBeNull();
  await fireEvent.click(nextButton);
  await fireEvent.click(previousButton);
  expect([next, previous]).toEqual([1, 1]);
  await rerender({ loading: true });
  expect(nextButton).toBeDisabled();
  expect(previousButton).toBeDisabled();
});
it('renders the search field in the filters slot above the table, not inside its rows', () => {
  const example = examples.entries
    .find((e) => e.name === 'Table')!
    .examples.find((e) => e.title === 'Add a search filter to a table')!;
  const { container, getByRole } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  const search = getByRole('searchbox', { name: 'Search products' });
  expect(search).toHaveAttribute('placeholder', 'Search products');
  expect(search.closest('.filters')).not.toBeNull();
  expect(search.closest('table')).toBeNull();
  expect(container.querySelector('.filters')?.nextElementSibling).toHaveClass('scroll');
  expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
});
