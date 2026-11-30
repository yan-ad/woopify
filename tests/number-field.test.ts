import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import NumberField from '../src/lib/components/forms/NumberField.svelte';
afterEach(cleanup);
it('renders custom controls after the suffix and emits edits on stepping', async () => {
  const oninput = vi.fn(),
    onchange = vi.fn();
  const { getByRole, getByText } = render(NumberField, {
    label: 'Quantity',
    value: '3',
    suffix: 'CAD',
    min: 0,
    max: 4,
    oninput,
    onchange,
  });
  const input = getByRole('spinbutton');
  expect(getByText('CAD').nextElementSibling).toHaveClass('number-stepper');
  await fireEvent.click(getByRole('button', { name: 'Increase value' }));
  expect(input).toHaveValue(4);
  expect(getByRole('button', { name: 'Increase value' })).toBeDisabled();
  expect(oninput).toHaveBeenCalledOnce();
  expect(onchange).toHaveBeenCalledOnce();
  await fireEvent.click(getByRole('button', { name: 'Decrease value' }));
  expect(input).toHaveValue(3);
});
it('supports decimal steps without floating point drift', async () => {
  const { getByRole } = render(NumberField, { value: '0.2', step: 0.1 });
  await fireEvent.click(getByRole('button', { name: 'Increase value' }));
  expect(getByRole('spinbutton')).toHaveValue(0.3);
});
it.each([{ disabled: true }, { readOnly: true }])(
  'keeps both controls visible and disabled for %j',
  (props) => {
    const { getByRole } = render(NumberField, props);
    expect(getByRole('button', { name: 'Increase value' })).toBeDisabled();
    expect(getByRole('button', { name: 'Decrease value' })).toBeDisabled();
  },
);
