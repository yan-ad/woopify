import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import FilterBar, { splitValues } from '../src/lib/components/layout/FilterBar.svelte';
import type { FilterField } from '../src/lib';
afterEach(cleanup);
const fields: FilterField[] = [
  {
    key: 'status',
    label: 'Status',
    type: 'options',
    options: [
      { value: 'delivered', label: 'Delivered' },
      { value: 'pending', label: 'Pending' },
    ],
  },
  { key: 'awb', label: 'Tracking', type: 'values' },
  { key: 'customer', label: 'Customer', type: 'values', spaced: true },
  { key: 'period', label: 'Period', type: 'dateRange' },
];
it('splits pasted values while preserving spaces for spaced fields', () => {
  expect(splitValues(' A, B;C\nD ')).toEqual(['A', 'B', 'C', 'D']);
  expect(splitValues('Jane Smith, John Doe', true)).toEqual(['Jane Smith', 'John Doe']);
});
it('toggles options with reusable checkboxes and clears committed filters', async () => {
  const onchange = vi.fn(),
    onclear = vi.fn();
  const { getByRole } = render(FilterBar, { fields, onchange, onclear });
  await fireEvent.click(getByRole('combobox', { name: 'Search and filter' }));
  await fireEvent.click(getByRole('option', { name: 'Status', hidden: true }));
  await fireEvent.click(getByRole('checkbox', { name: 'Delivered', hidden: true }));
  expect(onchange).toHaveBeenLastCalledWith({ status: ['delivered'] }, 'status');
  await fireEvent.click(getByRole('button', { name: 'Done', hidden: true }));
  await fireEvent.click(getByRole('button', { name: 'Clear all filters' }));
  expect(onchange).toHaveBeenLastCalledWith({}, null);
  expect(onclear).toHaveBeenCalledOnce();
});
it('adds typed search values, deduplicates pasted items and removes chips with keyboard', async () => {
  const onchange = vi.fn();
  const { getByRole } = render(FilterBar, { fields, onchange });
  const input = getByRole('combobox', { name: 'Search and filter' });
  await fireEvent.input(input, { target: { value: 'ABC ABC def' } });
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(onchange).toHaveBeenLastCalledWith({ awb: ['ABC', 'def'] }, 'awb');
  await fireEvent.keyDown(input, { key: 'Backspace' });
  const chip = getByRole('button', { name: 'Tracking: ABC, def' });
  expect(chip).toHaveFocus();
  await fireEvent.keyDown(chip, { key: 'Delete' });
  expect(onchange).toHaveBeenLastCalledWith({}, 'awb');
});
it('supports slash focus but does not steal it from text inputs', async () => {
  const { getByRole } = render(FilterBar, { fields });
  await fireEvent.keyDown(window, { key: '/' });
  expect(getByRole('combobox', { name: 'Search and filter' })).toHaveFocus();
});
it('adds multiple pasted values without duplicates and completes the values editor', async () => {
  const onchange = vi.fn();
  const { getByRole } = render(FilterBar, { fields, onchange });
  await fireEvent.click(getByRole('combobox', { name: 'Search and filter' }));
  await fireEvent.click(getByRole('option', { name: 'Customer', hidden: true }));
  const input = getByRole('textbox', { name: 'Add Customer', hidden: true });
  await fireEvent.paste(input, {
    clipboardData: { getData: () => 'Jane Smith,Jane Smith;John Doe' },
  });
  expect(onchange).toHaveBeenLastCalledWith({ customer: ['Jane Smith', 'John Doe'] }, 'customer');
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(getByRole('combobox', { name: 'Search and filter' })).toHaveFocus();
});
