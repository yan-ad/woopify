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
it('auto-fits an inline action snippet, prioritizes it over menus and isolates action clicks', async () => {
  const { default: Harness } = await import('./fixtures/DataTableInlineActionsHarness.svelte');
  const view = vi.fn(),
    print = vi.fn(),
    navigate = vi.fn();
  const { container, getByRole, rerender } = render(Harness, { view, print, navigate });
  const cell = getByRole('button', { name: 'View' }).closest('td')!;
  expect(getByRole('button', { name: 'View' }).querySelector('svg')).not.toBeNull();
  expect(getByRole('button', { name: 'Print' }).querySelector('svg')).not.toBeNull();
  const header = getByRole('columnheader', { name: 'Actions' });
  for (const element of [cell, header]) {
    expect(element).toHaveClass('pinned');
    expect(element.style.position).toBe('sticky');
    expect(element.style.insetInlineEnd).toBe('0px');
    expect(element.style.width).toBe('44px');
  }
  expect(container.querySelectorAll('col')).toHaveLength(4);
  expect(getByRole('button', { name: 'Print' })).toBeDisabled();
  expect(container.querySelector('[aria-label="Actions: 42"]')).toBeNull();
  await fireEvent.click(getByRole('button', { name: 'View' }));
  expect(view).toHaveBeenCalledWith({ id: '42', canPrint: false });
  expect(navigate).not.toHaveBeenCalled();
  expect(print).not.toHaveBeenCalled();
  await fireEvent.click(getByRole('button', { name: 'Toggle view options' }));
  expect(container.querySelector('[aria-label="Hide Actions"]')).toBeNull();
  expect(container.querySelector('[aria-label="Move Actions"]')).toBeNull();
  await rerender({ showPrint: false });
  expect(container.querySelector('[aria-label="Print"]')).toBeNull();
});
it('keeps the inline action column pinned in the synchronized floating header', async () => {
  const { default: Harness } = await import('./fixtures/DataTableInlineActionsHarness.svelte');
  const { container } = render(Harness, { view: vi.fn(), print: vi.fn(), navigate: vi.fn() });
  const region = container.querySelector('.table-scroll') as HTMLElement;
  const head = region.querySelector('thead')!;
  vi.spyOn(region, 'getBoundingClientRect').mockReturnValue({
    top: -50,
    bottom: 500,
    left: 0,
    right: 800,
    width: 800,
    height: 550,
  } as DOMRect);
  vi.spyOn(head, 'getBoundingClientRect').mockReturnValue({
    top: -50,
    bottom: -18,
    height: 32,
  } as DOMRect);
  window.dispatchEvent(new Event('scroll'));
  const { waitFor } = await import('@testing-library/svelte');
  await waitFor(() => expect(container.querySelector('.floating-header')).not.toBeNull());
  const header = container.querySelector('.floating-header th:last-child') as HTMLElement;
  expect(header).toHaveTextContent('Actions');
  expect(header.style.insetInlineEnd).toBe('0px');
  expect(header.style.width).toBe('44px');
});
it('keeps disabled row checkboxes rendered and skips them during select-all', async () => {
  const onselectionchange = vi.fn();
  const { getByRole, container, rerender } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    rowSelectionDisabled: (row) => row.id === '2',
    onselectionchange,
  });
  const disabled = getByRole('checkbox', { name: 'Select row 2' });
  expect(disabled).toBeDisabled();
  expect(disabled.closest('label')?.querySelector('.box')).not.toBeNull();
  expect(container.querySelectorAll('tbody input[type="checkbox"]')).toHaveLength(3);
  await fireEvent.click(getByRole('checkbox', { name: 'Select all rows on this page' }));
  expect(onselectionchange).toHaveBeenLastCalledWith(['1', '3'], [data[0], data[2]]);
  expect(disabled).not.toBeChecked();
  await rerender({ rowSelectionDisabled: true });
  expect(getByRole('checkbox', { name: 'Select all rows on this page' })).toBeDisabled();
});
it('opts into at most five page sizes and resets pagination when changing size', async () => {
  const onpaginationchange = vi.fn();
  const { getByRole, container, rerender, queryByRole } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    manual: true,
    rowCount: 500,
    pagination: { pageIndex: 2, pageSize: 50 },
    onpaginationchange,
  });
  await fireEvent.click(getByRole('button', { name: 'Toggle view options' }));
  expect(queryByRole('group', { name: 'Rows per page', hidden: true })).toBeNull();
  await rerender({ rowsPerPageOptions: [25, 50, 100, 200, 250, 500, -1, 50] });
  const sizes = container.querySelector('.page-sizes')!;
  expect(sizes.querySelectorAll('button')).toHaveLength(5);
  expect(sizes.querySelector('[aria-pressed="true"]')).toHaveTextContent('50');
  await fireEvent.click(
    [...sizes.querySelectorAll('button')].find((button) => button.textContent === '25')!,
  );
  expect(onpaginationchange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 25 });
});
it('keeps non-sortable column headings present instead of treating their labels as unavailable', () => {
  const { getByRole } = render(DataTable, {
    data,
    columns: columns.map((column) => ({ ...column, sortable: false })),
    getRowId: (row) => row.id,
  });
  const heading = getByRole('button', { name: 'Customer' });
  expect(heading).toBeDisabled();
  expect(heading.closest('th')).toHaveTextContent('Customer');
});
it('optionally hides the first data column from options and disables sorting without hiding its cells', async () => {
  const onsortingchange = vi.fn();
  const { getByRole, container, rerender } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    lockFirstColumn: true,
    sorting: [{ id: 'name', desc: false }],
    onsortingchange,
  });
  expect(getByRole('button', { name: 'Customer' })).toBeDisabled();
  expect(getByRole('button', { name: 'Status' })).not.toBeDisabled();
  expect(container.querySelector('tbody tr')).toHaveTextContent('Charlie');
  expect(container.querySelector('tbody td:nth-child(2)')).toHaveClass('pinned');
  await fireEvent.click(getByRole('button', { name: 'Toggle view options' }));
  expect(container.querySelector('[aria-label="Reorder Customer"]')).toBeNull();
  expect(container.querySelector('[aria-label="Reorder Status"]')).not.toBeNull();
  await rerender({ lockFirstColumn: false });
  expect(getByRole('button', { name: 'Customer' })).not.toBeDisabled();
  expect(container.querySelector('[aria-label="Reorder Customer"]')).not.toBeNull();
  expect(onsortingchange).not.toHaveBeenCalled();
});
it('grows columns to fit measured badge content instead of wrapping it', async () => {
  const bounds = vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      const width = this.classList.contains('cell-content') ? 260 : 0;
      return {
        width,
        height: 20,
        top: 0,
        left: 0,
        right: width,
        bottom: 20,
        x: 0,
        y: 0,
        toJSON() {},
      } as DOMRect;
    });
  try {
    const { container } = render(DataTable, {
      data: [{ id: '1', status: 'Waiting for Shipment' }],
      columns: [
        {
          id: 'status',
          header: 'Shipment status',
          size: 100,
          badge: (value) => ({ label: String(value), tone: 'info' }),
        },
      ],
      getRowId: (row) => row.id,
    });
    const { waitFor } = await import('@testing-library/svelte');
    await waitFor(() =>
      expect((container.querySelector('tbody td:nth-child(2)') as HTMLElement).style.width).toBe(
        '276px',
      ),
    );
    expect((container.querySelector('thead th:nth-child(2)') as HTMLElement).style.width).toBe(
      '276px',
    );
    expect(container.querySelector('.cell-content .badge')).toHaveTextContent(
      'Waiting for Shipment',
    );
  } finally {
    bounds.mockRestore();
  }
});

it('hides pagination on a single page and restores it when results span multiple pages', async () => {
  const { queryByRole, getByRole, rerender } = render(DataTable, {
    data,
    columns,
    getRowId: (row) => row.id,
    pagination: { pageIndex: 0, pageSize: 50 },
  });
  expect(queryByRole('navigation', { name: 'Table pagination' })).toBeNull();
  await rerender({ manual: true, rowCount: 3 });
  expect(queryByRole('navigation', { name: 'Table pagination' })).toBeNull();
  await rerender({ rowCount: 100 });
  expect(getByRole('navigation', { name: 'Table pagination' })).toBeInTheDocument();
  await rerender({ pagination: { pageIndex: 1, pageSize: 50 } });
  expect(getByRole('button', { name: 'Previous page' })).toBeEnabled();
  expect(getByRole('button', { name: 'Next page' })).toBeDisabled();
});
it('drops column widths and horizontal scrolling while empty and restores them with results', async () => {
  const { container, rerender } = render(DataTable, {
    data: [],
    columns,
    getRowId: (row) => String(row.id),
  });
  const region = container.querySelector('.table-scroll') as HTMLElement;
  expect(region).toHaveClass('empty');
  expect(region).not.toHaveAttribute('tabindex');
  expect(region.querySelector('colgroup')).toBeNull();
  expect(region.querySelector('table')!.style.width).toBe('100%');
  await rerender({ data });
  expect(region).not.toHaveClass('empty');
  expect(region.querySelector('colgroup')).not.toBeNull();
  expect(region).toHaveAttribute('tabindex', '0');
  region.scrollLeft = 120;
  await rerender({ data: [] });
  expect(region.scrollLeft).toBe(0);
});
