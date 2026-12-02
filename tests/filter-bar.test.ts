import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import FilterBar, { splitValues } from '../src/lib/components/layout/FilterBar.svelte';
import FilterBarViewOptions from '../src/lib/components/layout/FilterBarViewOptions.svelte';
import type { FilterField } from '../src/lib';
afterEach(cleanup);
it('separates columns only when sorting or toggle settings precede them', async () => {
  const { container, rerender } = render(FilterBarViewOptions, {
    columns: [{ key: 'order', label: 'Order' }],
    sortOptions: [],
    sortBy: '',
    toggles: [],
    columnsLabel: 'Columns',
    sortLabel: 'Sort by',
    oncolumnschange: vi.fn(),
    onsortchange: vi.fn(),
    ontogglechange: vi.fn(),
  });
  const hasSeparatedColumns = () =>
    container.querySelector('.view-options:has(> .setting-row) > .columns') !== null;
  expect(hasSeparatedColumns()).toBe(false);
  await rerender({ sortOptions: [{ value: 'order', label: 'Order' }] });
  expect(hasSeparatedColumns()).toBe(true);
  await rerender({ sortOptions: [], toggles: [{ key: 'group', label: 'Group orders' }] });
  expect(hasSeparatedColumns()).toBe(true);
  await rerender({ toggles: [] });
  expect(hasSeparatedColumns()).toBe(false);
});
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
  expect(document.querySelector('.editor')?.textContent).not.toContain('Done');
  await fireEvent.keyDown(getByRole('checkbox', { name: 'Delivered', hidden: true }), {
    key: 'Escape',
  });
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
});
it('disables view options by default and exposes configurable columns when enabled', async () => {
  const oncolumnschange = vi.fn(),
    onsortchange = vi.fn(),
    onviewtogglechange = vi.fn();
  const { getByRole, rerender } = render(FilterBar, { fields });
  expect(document.querySelector('button[aria-label="Toggle view options"]')).toBeNull();
  await rerender({ columns: [{ key: 'date', label: 'Date' }] });
  expect(document.querySelector('button[aria-label="Toggle view options"]')).toBeNull();
  await rerender({
    viewOptions: true,
    columns: [
      { key: 'date', label: 'Date' },
      { key: 'customer', label: 'Customer', visible: false },
    ],
    sortOptions: [{ value: 'date', label: 'Date' }],
    sortBy: 'date',
    viewToggles: [{ key: 'batch', label: 'Group by batch' }],
    oncolumnschange,
    onsortchange,
    onviewtogglechange,
  });
  await fireEvent.click(getByRole('button', { name: 'Toggle view options' }));
  await fireEvent.click(getByRole('button', { name: 'Show Customer column', hidden: true }));
  expect(oncolumnschange.mock.calls.at(-1)![0][1].visible).toBe(true);
  await fireEvent.keyDown(getByRole('button', { name: 'Reorder Customer', hidden: true }), {
    key: 'ArrowUp',
  });
  expect(oncolumnschange.mock.calls.at(-1)![0].map((c: { key: string }) => c.key)).toEqual([
    'customer',
    'date',
  ]);
  await fireEvent.click(getByRole('switch', { name: 'Group by batch', hidden: true }));
  expect(onviewtogglechange).toHaveBeenCalledWith('batch', true);
});
it('enables the view-options button from the playground property toggle', async () => {
  const { default: Playground } = await import('../src/docs/ReferencePlayground.svelte');
  const { getByRole, queryByRole } = render(Playground, { name: 'FilterBar' });
  expect(queryByRole('button', { name: 'Toggle view options' })).toBeNull();
  await fireEvent.click(getByRole('checkbox', { name: 'viewOptions' }));
  const button = getByRole('button', { name: 'Toggle view options' });
  expect(button).toBeEnabled();
  await fireEvent.click(button);
  expect(getByRole('button', { name: 'Hide Date column', hidden: true })).toBeInTheDocument();
  expect(
    getByRole('button', { name: 'Show Destination column', hidden: true }),
  ).toBeInTheDocument();
  await fireEvent.click(getByRole('checkbox', { name: 'viewOptions' }));
  expect(queryByRole('button', { name: 'Toggle view options' })).toBeNull();
});
it('navigates scope views with arrows and selects with Enter-style activation', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  const onscopechange = vi.fn();
  const { getByRole, container } = render(FilterBar, {
    fields,
    scopeOptions: [
      { value: 'all', label: 'All' },
      { value: 'disabled', label: 'Disabled view', disabled: true },
      { value: 'open', label: 'Open' },
    ],
    onscopechange,
  });
  document.querySelectorAll('[popover]').forEach((panel) => panel.removeAttribute('popover'));
  const trigger = getByRole('button', { name: 'Filter scope' });
  trigger.focus();
  await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const all = getByRole('button', { name: 'All', hidden: true });
  const open = getByRole('button', { name: 'Open', hidden: true });
  await waitFor(() => expect(all).toHaveFocus());
  await fireEvent.keyDown(all, { key: 'ArrowDown' });
  expect(open).toHaveFocus();
  await fireEvent.keyDown(open, { key: 'Home' });
  expect(all).toHaveFocus();
  await fireEvent.click(open);
  expect(onscopechange).toHaveBeenCalledWith('open');
  expect(trigger).toHaveFocus();
  expect(container.querySelector('.scope-button')).not.toHaveClass('open');
});
it('commits automatically suggested option and date matches from the bar', async () => {
  const onchange = vi.fn();
  const { getByRole } = render(FilterBar, {
    fields: [
      ...fields,
      {
        key: 'courier',
        label: 'Courier',
        type: 'options',
        options: [{ value: 'jne', label: 'JNE Express' }],
      },
    ],
    onchange,
  });
  const input = getByRole('combobox', { name: 'Search and filter' });
  await fireEvent.input(input, { target: { value: 'JNE' } });
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(onchange).toHaveBeenLastCalledWith({ courier: ['jne'] }, 'courier');
  await fireEvent.input(input, { target: { value: '31/01/2025 to 01/01/2025' } });
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(onchange).toHaveBeenLastCalledWith(
    { courier: ['jne'], period: ['2025-01-01', '2025-01-31'] },
    'period',
  );
});
it('only suggests fields that have not been added and makes them available again after removal', async () => {
  const { getByRole, queryByRole, container } = render(FilterBar, {
    fields,
    values: { status: ['delivered'], awb: ['ABC'] },
  });
  const input = getByRole('combobox', { name: 'Search and filter' });
  await fireEvent.click(input);
  expect(queryByRole('option', { name: 'Status', hidden: true })).toBeNull();
  expect(queryByRole('option', { name: 'Tracking', hidden: true })).toBeNull();
  await fireEvent.input(input, { target: { value: 'delivered' } });
  expect(queryByRole('option', { name: 'Status: Delivered', hidden: true })).toBeNull();
  expect(container.textContent).not.toContain('in use');
  await fireEvent.click(getByRole('button', { name: 'Remove Status filter' }));
  await fireEvent.input(input, { target: { value: 'Status' } });
  expect(getByRole('option', { name: 'Status', hidden: true })).toBeInTheDocument();
});

it('places add-filter directly after the last chip before the flexible input', async () => {
  const { getByRole, container } = render(FilterBar, {
    fields,
    values: { status: ['paid'], sku: ['ABC'] },
  });
  document.querySelectorAll('[popover]').forEach((panel) => panel.removeAttribute('popover'));
  await fireEvent.click(getByRole('button', { name: 'Status: paid' }));
  const add = getByRole('button', { name: 'Add another filter' });
  const wrapper = add.closest('.add-filter')!;
  const chips = container.querySelectorAll('.chips > .filter-chip');
  expect(wrapper.previousElementSibling).toBe(chips[chips.length - 1]);
  expect(wrapper.nextElementSibling).toBe(getByRole('combobox', { name: 'Search and filter' }));
  expect(add.closest('.actions')).toBeNull();
  expect(getByRole('button', { name: 'Clear all filters' }).closest('.actions')).not.toBeNull();
  await fireEvent.click(add);
  expect(getByRole('combobox', { name: 'Search and filter' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});
it('focuses the search input when its icon button is clicked', async () => {
  const { getByRole } = render(FilterBar, { fields, label: 'Find orders' });
  const searchButton = getByRole('button', { name: 'Find orders' });
  expect(searchButton).toHaveAttribute('type', 'button');
  await fireEvent.click(searchButton);
  expect(getByRole('combobox', { name: 'Find orders' })).toHaveFocus();
});
it('uses the shared menu command target and preserves scope actions', async () => {
  const onscopeaction = vi.fn();
  const { getByRole } = render(FilterBar, { fields, onscopeaction });
  document.querySelectorAll('[popover]').forEach((panel) => panel.removeAttribute('popover'));
  const trigger = getByRole('button', { name: 'Filter scope' });
  expect(trigger).toHaveAttribute('data-command-for');
  await fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await fireEvent.click(getByRole('button', { name: 'Actions for All', hidden: true }));
  expect(onscopeaction).toHaveBeenCalledWith('all');
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
it('updates column-list edge fades without putting settings in the scrolling list', async () => {
  const { container } = render(FilterBarViewOptions, {
    columns: Array.from({ length: 30 }, (_, index) => ({
      key: `c${index}`,
      label: `Column ${index}`,
    })),
    rowsPerPageOptions: [25, 50, 100],
    sortOptions: [],
    sortBy: '',
    toggles: [],
    columnsLabel: 'Columns',
    sortLabel: 'Sort by',
    oncolumnschange: vi.fn(),
    onsortchange: vi.fn(),
    ontogglechange: vi.fn(),
  });
  const list = container.querySelector('ol')!;
  Object.defineProperties(list, { clientHeight: { value: 200 }, scrollHeight: { value: 800 } });
  await fireEvent.scroll(list);
  expect(list).not.toHaveClass('fade-top');
  expect(list).toHaveClass('fade-bottom');
  list.scrollTop = 100;
  await fireEvent.scroll(list);
  expect(list).toHaveClass('fade-top', 'fade-bottom');
  list.scrollTop = 600;
  await fireEvent.scroll(list);
  expect(list).toHaveClass('fade-top');
  expect(list).not.toHaveClass('fade-bottom');
  expect(list.contains(container.querySelector('.page-sizes'))).toBe(false);
});
