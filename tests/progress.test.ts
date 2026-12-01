import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Progress from '../src/lib/components/feedback/Progress.svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
import examples from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('exposes the uploading progress as 18 of 24', () => {
  const { getByRole } = render(Progress, {
    accessibilityLabel: 'Uploading images',
    value: 18,
    max: 24,
  });
  const bar = getByRole('progressbar', { name: 'Uploading images' }) as HTMLProgressElement;
  expect(bar.position).toBe(0.75);
});
it('stretches the upload label row and bar across the available width', () => {
  const example = examples.entries
    .find((entry) => entry.name === 'Progress')!
    .examples.find((item) => item.title === 'Pair progress with a label')!;
  const { container, getByText, getByRole } = render(PreviewTree, {
    node: example.nodes[0] as PreviewNode,
  });
  const stack = container.firstElementChild as HTMLElement;
  expect(stack.style.inlineSize).toBe('100%');
  expect(stack.style.alignItems).toBe('stretch');
  expect(getByText('Uploading images')).toBeInTheDocument();
  expect(getByText('18 of 24')).toBeInTheDocument();
  expect(getByRole('progressbar')).toHaveAttribute('value', '18');
});
it('omits value for indeterminate progress and supports switching states', async () => {
  const { getByRole, rerender } = render(Progress, { accessibilityLabel: 'Importing products' });
  const bar = getByRole('progressbar') as HTMLProgressElement;
  expect(bar).not.toHaveAttribute('value');
  expect(bar.position).toBe(-1);
  await rerender({ value: 0 });
  expect(getByRole('progressbar')).toHaveAttribute('value', '0');
  expect((getByRole('progressbar') as HTMLProgressElement).position).toBe(0);
  await rerender({ value: undefined });
  expect(getByRole('progressbar')).not.toHaveAttribute('value');
  expect((getByRole('progressbar') as HTMLProgressElement).position).toBe(-1);
});
