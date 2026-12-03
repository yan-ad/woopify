import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Harness from './fixtures/HeaderMenuHarness.svelte';
afterEach(cleanup);
it('keeps header menu and popover actions inside their overlay styling boundary', () => {
  const { container } = render(Harness);
  const eligible = container.querySelectorAll('.header-actions .woopify-button:not([popover] *)');
  expect([...eligible].map((button) => button.textContent?.trim())).toEqual(['Actions', '']);
  expect(container.querySelector('.more > .woopify-button')).not.toBeNull();
  const moreAction = [...container.querySelectorAll('.woopify-button')].find(
    (button) => button.textContent?.trim() === 'More action',
  )!;
  expect(moreAction.closest('[popover]')).not.toBeNull();
  expect([...eligible]).not.toContain(moreAction);
  expect(container.querySelectorAll('.header-actions [popover] .woopify-button')).toHaveLength(4);
});
