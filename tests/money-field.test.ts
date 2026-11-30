import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import MoneyField from '../src/lib/components/forms/MoneyField.svelte';
afterEach(cleanup);
it.each([
  [{ currencyCode: 'auto' }, null],
  [{ currencyCode: 'USD' }, '$'],
  [{ currencyCode: 'SGD' }, 'S$'],
])('renders the expected currency marker for %j', (props, marker) => {
  const { queryByText } = render(MoneyField, { value: '24.99', ...props });
  if (marker) expect(queryByText(marker)).toBeInTheDocument();
  else expect(queryByText('USD')).toBeNull();
});
it('uses custom steppers and emits numeric edits', async () => {
  const oninput = vi.fn();
  const { getByRole } = render(MoneyField, { value: '24.99', currencyCode: 'USD', oninput });
  await fireEvent.click(getByRole('button', { name: 'Increase value' }));
  expect(getByRole('spinbutton')).toHaveValue(25);
  expect(oninput).toHaveBeenCalledOnce();
});
it.each([{ disabled: true }, { readOnly: true }])(
  'keeps money steppers visible and disabled for %j',
  (props) => {
    const { getByRole } = render(MoneyField, { value: '24.99', ...props });
    expect(getByRole('button', { name: 'Increase value' })).toBeDisabled();
    expect(getByRole('button', { name: 'Decrease value' })).toBeDisabled();
  },
);
