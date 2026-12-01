import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
import examples from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('renders the catalog graphic beside the chip label', () => {
  const example = examples.entries
    .find((e) => e.name === 'Chip')!
    .examples.find((e) => e.title === 'Add an icon to reinforce meaning')!;
  const { container } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  expect(container.querySelector('.graphic svg')).not.toBeNull();
  expect(container.querySelector('.label')).toHaveTextContent('Electronics');
});
it('retains full long labels in the DOM and renders their graphics separately', () => {
  const example = examples.entries
    .find((e) => e.name === 'Chip')!
    .examples.find((e) => e.title === 'Handle long text with truncation')!;
  const { container } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  expect(container.querySelectorAll('.chip')).toHaveLength(2);
  expect(container.querySelector('.label')?.textContent).toContain(
    'when it exceeds the container width',
  );
  expect(container.querySelectorAll('.graphic svg')).toHaveLength(1);
});
it('preserves the subdued/base distinction in the visual-weight example', () => {
  const example = examples.entries
    .find((e) => e.name === 'Chip')!
    .examples.find((e) => e.title === 'Set visual weight with color variants')!;
  const { getByText } = render(PreviewTree, { node: example.nodes[0] as PreviewNode });
  expect(getByText('Draft').closest('.chip')).toHaveAttribute('data-color', 'subdued');
  expect(getByText('Published').closest('.chip')).toHaveAttribute('data-color', 'base');
});
it('renders an accessible trailing remove icon and calls onremove', async () => {
  const { default: Chip } = await import('../src/lib/components/content/Chip.svelte');
  const { fireEvent } = await import('@testing-library/svelte');
  let removed = 0;
  const { getByRole } = render(Chip, {
    removable: true,
    accessibilityLabel: 'Active',
    onremove: () => removed++,
  });
  const remove = getByRole('button', { name: 'Remove Active' });
  expect(remove.querySelector('svg')).not.toBeNull();
  expect(remove.textContent?.trim()).toBe('');
  await fireEvent.click(remove);
  expect(removed).toBe(1);
});
