import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Switch from '../src/lib/components/forms/Switch.svelte';
afterEach(cleanup);
it('uses a namespaced switch and preserves readonly/disabled behavior', async () => {
  const { getByRole, rerender } = render(Switch, {
    label: 'Notifications',
    checked: true,
    readOnly: true,
  });
  const input = getByRole('switch');
  expect(input).toHaveClass('woopify-switch');
  await fireEvent.click(input);
  expect(input).toBeChecked();
  await rerender({ disabled: true });
  expect(input).toBeDisabled();
});
