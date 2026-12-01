import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
afterEach(cleanup);
it('adds a themed preview header and expands/restores the existing preview', async () => {
  const { getByRole, getByText, container } = render(ExampleCard, {
    index: 0,
    example: {
      title: 'Button example',
      description: '',
      nodes: [{ name: 'Button', props: {}, children: ['Save'] }],
      warnings: [],
      source: '',
    },
  });
  expect(getByText('Preview')).toBeInTheDocument();
  const save = getByRole('button', { name: 'Save' });
  await fireEvent.click(getByRole('button', { name: 'Expand preview' }));
  expect(container.querySelector('.example-columns')).toHaveClass('expanded');
  expect(getByRole('button', { name: 'Restore preview' })).toHaveAttribute('aria-expanded', 'true');
  expect(getByRole('button', { name: 'Save' })).toBe(save);
  await fireEvent.keyDown(window, { key: 'Escape' });
  expect(container.querySelector('.example-columns')).not.toHaveClass('expanded');
  expect(getByRole('button', { name: 'Expand preview' })).toHaveAttribute('aria-expanded', 'false');
});
