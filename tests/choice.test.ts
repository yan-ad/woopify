import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import Choice from '../src/lib/components/forms/Choice.svelte';
import ChoiceList from '../src/lib/components/forms/ChoiceList.svelte';
import Harness from './ChoiceHarness.svelte';
afterEach(cleanup);
describe('Choice defaults and group semantics', () => {
  it('honors standalone defaultSelected', () => {
    const { getByRole } = render(Choice, { value: 'a', label: 'A', defaultSelected: true });
    expect(getByRole('radio', { name: 'A' })).toBeChecked();
  });
  it.each([false, true])('restores child defaults on reset (multiple=%s)', async (multiple) => {
    const { getByLabelText, getByRole } = render(Harness, { multiple });
    expect(getByLabelText('Standard')).toBeChecked();
    await fireEvent.click(getByLabelText(multiple ? 'Standard' : 'Express'));
    expect(getByLabelText('Standard')).not.toBeChecked();
    await fireEvent.click(getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(getByLabelText('Standard')).toBeChecked());
    expect(getByLabelText('Express')).not.toBeChecked();
  });
  it('does not replace an explicit parent selection with child defaults', () => {
    const { getByLabelText } = render(Harness, { explicit: true });
    expect(getByLabelText('Express')).toBeChecked();
    expect(getByLabelText('Standard')).not.toBeChecked();
  });
  it('associates errors with inputs and lets the list disable every option', () => {
    const { getByRole, getByText, queryByText } = render(ChoiceList, {
      label: 'Delivery',
      error: 'Choose delivery',
      details: 'Hidden help',
      disabled: true,
      options: [{ value: 'a', label: 'A' }],
    });
    const input = getByRole('radio', { name: 'A' });
    expect(input).toBeDisabled();
    expect(getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', getByText('Choose delivery').id);
    expect(queryByText('Hidden help')).toBeNull();
  });
});

it.each([false, true])(
  'retains error semantics for radio and checkbox lists (multiple=%s)',
  (multiple) => {
    const { getByRole, getByText } = render(ChoiceList, {
      label: 'Product visibility',
      multiple,
      error: 'Please select an option',
      options: [{ value: 'optional', label: 'Optional' }],
      values: ['optional'],
    });
    const input = getByRole(multiple ? 'checkbox' : 'radio', { name: 'Optional' });
    expect(multiple ? input : getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', getByText('Please select an option').id);
  },
);
