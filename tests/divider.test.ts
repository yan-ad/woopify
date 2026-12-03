import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Divider from '../src/lib/components/layout/Divider.svelte';
afterEach(cleanup);
it('defaults to base inline spacing and supports opting out in either direction', async () => {
  const { getByRole, rerender } = render(Divider);
  expect(getByRole('separator')).toHaveAttribute('data-margin-inline', 'base');
  expect(getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  await rerender({ marginInline: 'none', color: 'strong' });
  expect(getByRole('separator')).toHaveAttribute('data-margin-inline', 'none');
  expect(getByRole('separator')).toHaveClass('strong');
  await rerender({ direction: 'block' });
  expect(getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  expect(getByRole('separator')).toHaveClass('vertical');
});
