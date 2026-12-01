import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Harness from './fixtures/SplitButtonHarness.svelte';
afterEach(cleanup);
it('joins a primary action with an independent menu command trigger', async () => {
  const onfulfill = vi.fn();
  const { getByRole } = render(Harness, { onfulfill });
  const action = getByRole('button', { name: 'Mark as fulfilled' });
  const trigger = getByRole('button', { name: 'More fulfillment actions' });
  expect(action).toHaveAttribute('data-variant', 'primary');
  expect(trigger).toHaveAttribute('data-variant', 'primary');
  expect(trigger).toHaveAttribute('data-icon-only', 'true');
  expect(trigger.querySelector('.menu-chevron svg')).not.toBeNull();
  await fireEvent.click(action);
  expect(onfulfill).toHaveBeenCalledOnce();
  await fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(onfulfill).toHaveBeenCalledOnce();
});
