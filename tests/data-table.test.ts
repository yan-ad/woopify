import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import DataTable from '../src/lib/components/layout/DataTable.svelte';
beforeEach(() =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  ),
);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const data = [
  { id: '1', name: 'Charlie', status: 'Paid' },
  { id: '2', name: 'Alice', status: 'Pending' },
  { id: '3', name: 'Bob', status: 'Paid' },
];
const columns = [
  { id: 'name', header: 'Customer', size: 150 },
  { id: 'status', header: 'Status', size: 160 },
];
it('sorts data, paginates and pins the selection, first and action columns', async () => {
  const { getByRole, container } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    pagination: { pageIndex: 0, pageSize: 2 },
    rowActions: [{ label: 'View', onClick: () => {} }],
  });
  expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
  await fireEvent.click(getByRole('button', { name: 'Customer' }));
  expect(container.querySelector('tbody tr')).toHaveTextContent('Alice');
  await fireEvent.click(getByRole('button', { name: 'Next page' }));
  expect(container.querySelector('tbody tr')).toHaveTextContent('Charlie');
  const cells = container.querySelectorAll('tbody tr:first-child td');
  expect((cells[0] as HTMLElement).style.insetInlineStart).toBe('0px');
  expect((cells[1] as HTMLElement).style.insetInlineStart).toBe('40px');
  expect((cells[3] as HTMLElement).style.insetInlineEnd).toBe('0px');
});
it('selects rows without replacing column headers or rendering bulk actions', async () => {
  const onselectionchange = vi.fn();
  const { getByRole, container } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    onselectionchange,
  });
  const header = container.querySelector('thead tr');
  await fireEvent.click(getByRole('checkbox', { name: 'Select row 2' }));
  expect(onselectionchange).toHaveBeenLastCalledWith(['2'], [data[1]]);
  expect(container.querySelector('thead tr')).toBe(header);
  expect(getByRole('button', { name: 'Customer' })).toBeInTheDocument();
  expect(container.querySelector('.selection-toolbar')).toBeNull();
});
it('emits server query state without sorting server-owned rows locally', async () => {
  const onsortingchange = vi.fn(),
    onpaginationchange = vi.fn();
  const { getByRole, container } = render(DataTable, {
    data: data.slice(0, 2),
    columns,
    getRowId: (row) => row.id,
    manual: true,
    rowCount: 25,
    pagination: { pageIndex: 0, pageSize: 2 },
    onsortingchange,
    onpaginationchange,
  });
  await fireEvent.click(getByRole('button', { name: 'Customer' }));
  expect(onsortingchange).toHaveBeenCalledWith([{ id: 'name', desc: false }]);
  expect(container.querySelector('tbody tr')).toHaveTextContent('Charlie');
  await fireEvent.click(getByRole('button', { name: 'Next page' }));
  expect(onpaginationchange).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 2 });
});
it('shows an empty-state icon and hides headers and pagination for no rows', () => {
  const { getByRole, queryByRole, container } = render(DataTable, {
    data: [],
    columns,
    getRowId: (row) => String(row.id),
  });
  expect(getByRole('heading', { name: 'No results found' })).toBeInTheDocument();
  expect(queryByRole('navigation', { name: 'Table pagination' })).toBeNull();
  expect(container.querySelector('thead')).toBeNull();
  expect(container.querySelector('.floating-header')).toBeNull();
  expect(container.querySelector('.empty-state .graphic svg')).not.toBeNull();
});
it('matches option filters exactly instead of matching substrings', () => {
  const { container } = render(DataTable, {
    data: [
      { id: '1', status: 'Fulfilled' },
      { id: '2', status: 'Unfulfilled' },
    ],
    columns: [
      { id: 'id', header: 'Order' },
      { id: 'status', header: 'Status' },
    ],
    getRowId: (row) => row.id,
    filters: [
      {
        key: 'status',
        label: 'Status',
        type: 'options',
        options: [{ value: 'Fulfilled', label: 'Fulfilled' }],
      },
    ],
    filterValues: { status: ['Fulfilled'] },
  });
  expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
  expect(container.querySelector('tbody tr')).not.toHaveTextContent('Unfulfilled');
});
it('retains explicit column widths when rows are selected', async () => {
  const { container, getByRole } = render(DataTable, { data, columns, getRowId: (row) => row.id });
  const before = [...container.querySelectorAll('col')].map((col) => col.style.width);
  await fireEvent.click(getByRole('checkbox', { name: 'Select all rows on this page' }));
  expect([...container.querySelectorAll('col')].map((col) => col.style.width)).toEqual(before);
  expect(before).toEqual(['40px', '150px', '160px']);
});
it('supports J/K pagination shortcuts without intercepting text input', async () => {
  const { container } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    pagination: { pageIndex: 0, pageSize: 1 },
  });
  await fireEvent.keyDown(document.body, { key: 'k' });
  expect(container.querySelector('tbody tr')).toHaveTextContent('Alice');
  await fireEvent.keyDown(document.body, { key: 'j' });
  expect(container.querySelector('tbody tr')).toHaveTextContent('Charlie');
  const input = container.querySelector('input.woopify-filter-input')!;
  await fireEvent.keyDown(input, { key: 'k' });
  expect(container.querySelector('tbody tr')).toHaveTextContent('Charlie');
});

it('keeps pagination on the last page with Previous enabled and Next disabled', async () => {
  const { getByRole } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    pagination: { pageIndex: 0, pageSize: 2 },
  });
  await fireEvent.click(getByRole('button', { name: 'Next page' }));
  expect(getByRole('navigation', { name: 'Table pagination' })).toBeInTheDocument();
  expect(getByRole('button', { name: 'Next page' })).toBeDisabled();
  expect(getByRole('button', { name: 'Previous page' })).toBeEnabled();
  await fireEvent.click(getByRole('button', { name: 'Previous page' }));
  expect(getByRole('button', { name: 'Next page' })).toBeEnabled();
});
it('delegates noninteractive row clicks without hijacking selection or double-activating links', async () => {
  const onrowclick = vi.fn();
  const { container, getByRole } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    onrowclick,
  });
  const row = container.querySelector('tbody tr')!;
  expect(row).toHaveClass('clickable');
  await fireEvent.click(row.querySelector('td:last-child')!);
  expect(onrowclick).toHaveBeenCalledWith(data[0]);
  expect(onrowclick).toHaveBeenCalledOnce();
  await fireEvent.click(getByRole('checkbox', { name: 'Select row 1' }));
  expect(onrowclick).toHaveBeenCalledOnce();
  await fireEvent.click(getByRole('link', { name: 'Charlie' }));
  expect(onrowclick).toHaveBeenCalledTimes(2);
});
it('does not mark ordinary rows as hover-delegated', () => {
  const { container } = render(DataTable, { data, columns, getRowId: (row) => row.id });
  expect(container.querySelector('tbody tr')).not.toHaveClass('clickable');
});

it('keeps the page checkbox indeterminate only while some page rows are selected', async () => {
  const { getByRole } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
  });
  const all = getByRole('checkbox', { name: 'Select all rows on this page' }) as HTMLInputElement;
  expect(all.checked).toBe(false);
  expect(all.indeterminate).toBe(false);
  await fireEvent.click(getByRole('checkbox', { name: 'Select row 1' }));
  expect(all.indeterminate).toBe(true);
  await fireEvent.click(all);
  expect(all.checked).toBe(true);
  expect(all.indeterminate).toBe(false);
  await fireEvent.click(all);
  expect(all.checked).toBe(false);
  expect(all.indeterminate).toBe(false);
});

it('uses the shared empty state and clears search, filters and pagination', async () => {
  const onfilterchange = vi.fn();
  const onpaginationchange = vi.fn();
  const { getByRole, getByText, container } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    filters: [{ key: 'status', label: 'Status', type: 'values' }],
    filterValues: { status: ['Unknown'] },
    emptyHeading: 'No orders found',
    onfilterchange,
    onpaginationchange,
  });
  expect(getByRole('heading', { name: 'No orders found' }).closest('.empty-state')).not.toBeNull();
  expect(getByText('Try changing the filters or search terms for this view')).toBeInTheDocument();
  const search = getByRole('combobox', { name: 'Search and filter' });
  await fireEvent.input(search, { target: { value: 'no match' } });
  await fireEvent.click(getByRole('button', { name: 'Clear search and filters' }));
  expect(search).toHaveValue('');
  expect(onfilterchange).toHaveBeenLastCalledWith({});
  expect(onpaginationchange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 50 });
  expect(container.querySelectorAll('tbody tr')).toHaveLength(3);
  expect(container.querySelector('thead')).not.toBeNull();
});
