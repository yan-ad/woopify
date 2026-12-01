import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
import examples from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('renders all combined header slots including supplemental status', () => {
  const example = examples.entries
    .find((e) => e.name === 'Section')!
    .examples.find((e) => e.title === 'Combine the header slots')!;
  const { getByText, getByRole, container } = render(PreviewTree, {
    node: example.nodes[0] as PreviewNode,
  });
  expect(getByText('Partially fulfilled').closest('.actions')).not.toBeNull();
  expect(getByText('#1001-F1').closest('.title')).not.toBeNull();
  expect(getByRole('button', { name: 'Fulfill items' })).toHaveAttribute('data-variant', 'primary');
  expect(container.querySelector('.title .badge-content')?.textContent).toBe('');
  expect(
    getByText('Partially fulfilled').closest('.badge')?.querySelector('.badge-content')
      ?.textContent,
  ).toBe('Partially fulfilled');
});
it('uses only the authored info button for the linked accessory tooltip', async () => {
  const { fireEvent, waitFor } = await import('@testing-library/svelte');
  const example = examples.entries
    .find((e) => e.name === 'Section')!
    .examples.find((e) => e.title === 'Qualify a heading with accessory content')!;
  const { getByRole, queryByRole, getByText } = render(PreviewTree, {
    node: example.nodes[0] as PreviewNode,
  });
  expect(queryByRole('button', { name: 'Save status' })).toBeNull();
  expect(getByText('12')).toBeInTheDocument();
  const info = getByRole('button', { name: 'About tracked shipments' });
  expect(info).toHaveAttribute('aria-describedby', 'tracked-shipments-tooltip');
  await fireEvent.mouseEnter(info);
  await waitFor(() =>
    expect(getByRole('tooltip', { hidden: true })).toHaveTextContent(
      'Shipments with a carrier tracking number from the last 30 days.',
    ),
  );
  await fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() =>
    expect(getByRole('tooltip', { hidden: true })).toHaveAttribute('data-open', 'false'),
  );
});
