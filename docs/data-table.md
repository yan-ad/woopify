# DataTable

DataTable combines TanStack Table core v9 with Woopify FilterBar, Checkbox, Badge, Button, Menu, Switch, Banner and EmptyState. It does not depend on React. Selection and the first data column are pinned left; row actions are pinned right. The table scrolls horizontally inside its region rather than overflowing the document.

```svelte
<script lang="ts">
  import { DataTable, type DataTableColumn } from '@yan-ad/woopify';
  type Order = { id: string; customer: string; total: number; status: string };
  let data = $state<Order[]>([
    { id: '#2785', customer: 'Jane Smith', total: 105800, status: 'Paid' },
  ]);
  let selectedIds = $state<string[]>([]);
  const columns: DataTableColumn<Order>[] = [
    { id: 'id', header: 'Order', size: 100 },
    { id: 'customer', header: 'Customer', size: 200 },
    { id: 'total', header: 'Total', align: 'end', format: (value) => String(value) },
    { id: 'status', header: 'Payment status', badge: (value) => ({ label: String(value) }) },
  ];
</script>

<DataTable
  {data}
  {columns}
  getRowId={(row) => row.id}
  bind:selectedIds
  rowActions={[{ label: 'View order', icon: 'view', onClick: (row) => console.log(row) }]}
/>
```

## Columns and content

Columns require unique `id` and `header`. `accessor` can be an object key or function; by default the id is used. `size` sets pixels (default 160); `sortable` defaults true. `align`, `hidden`, `format(value,row)`, `badge(value,row)`, and `cell` snippets customize cells. Badge callbacks return label, optional tone and icon; empty labels render nothing. A `cell` snippet receives `{ row, value }`. The first data column is always visible and locked in column options. FilterBar's view panel controls other columns' visibility and order.

`rowActions` accept label, optional icon/tone, disabled boolean or predicate, and `onClick(row)`. Row selection preserves the normal column headers; there is no built-in selected-only toolbar or bulk-action UI in this phase. Use `selectedIds` and `onselectionchange` to connect application-owned actions outside the table. Selection IDs can persist across pages; callbacks only return row objects currently loaded in `data`. `rowHref(row)` and `onrowclick(row)` provide first-column navigation/activation. `getRowId` must return stable unique IDs.

## Filtering, sorting and pagination

`filters`, bindable `filterValues`, and `onfilterchange` connect FilterBar. Local option filters use exact value matches, date filters compare ISO dates, and free-value filters use case-insensitive substring matching (OR within a field, AND across fields). `filterRow(row,values)` overrides that logic. No unrestricted text search is implied: searches target configured FilterBar fields. `sorting` and `pagination` are bindable, with `onsortingchange` and `onpaginationchange`. Default page size is 50. Sorting uses the accessor value, not formatted display text.

## TanStack Query / server data

TanStack Table owns table state; TanStack Query or your fetch layer owns networking. For server mode set `manual`, pass `rowCount`, and provide already filtered, sorted and paginated data. Bind `sorting`, `pagination`, and `filterValues` into your query key; use the corresponding callbacks to trigger query updates. Pass `loading` and `error` from the query. DataTable deliberately does not require a QueryClient or invent an API endpoint. Server-wide select-all is not implemented: the selection checkbox selects the current page only.

Other props: `selectable`, `showFilterBar`, `viewOptions`, `accessibilityLabel`, `rowActionsLabel`, `emptyHeading`, `emptyDescription`, `toolbar`, and `id`. Loading dims rows and disables pagination/selection; errors use Banner. Vertical scrolling belongs to the parent page. Pagination is sticky at the bottom-left, hidden when all results fit on a single page. It remains visible on the last page of a multi-page dataset with Previous enabled and Next disabled. Its transparent, content-sized dock reserves footer whitespace without covering the last rows with a full-width gradient; only the pagination pill accepts pointer events. Sticky headers and pinned cells use opaque backgrounds so horizontally scrolling text does not bleed through. Mobile keeps a horizontally scrollable semantic table, not a separate card rendering.

The Layout sidebar contains a live order-table demo with 125 sample rows, badges, actions and column settings. This is a local Woopify extension inspired by the supplied reference, not a claim of an upstream DataTable API match.

The demo uses the compact reference density: 32px rows, explicit pixel column widths, small status badges, and stable column headers during selection. The selection checkbox and first data column are opaque sticky cells at the left edge; the action column is opaque and sticky at the right edge. Horizontal scrolling is contained inside the table region, so long delivery methods do not overlap actions or the pinned columns.

## Row click delegation

Set `clickDelegate="control-id"` or `clickDelegate={row => `order-${row.id}`}` to activate an interactive descendant with that ID when the noninteractive part of its row is clicked. Custom cell snippets can supply the target link or button. `rowHref` and `onrowclick` automatically delegate to the generated first-column link. Delegated rows show a pointer cursor and hover fill, including the matching pinned-edge fades. Ordinary rows do not receive a hover fill; selected rows retain their selection fill.

Checkboxes, labels, links, buttons, editable controls, modified clicks, text selection, disabled targets, and loading rows are not hijacked. Keyboard users activate the original link/button; the table row is not added as a redundant tab stop.

## Empty results

Empty results use Woopify `EmptyState` with a `Clear search and filters` action. It clears the FilterBar search text and applied filters, resets the page index, and calls the existing filter/pagination callbacks for server queries.

When there are no visible rows, column headers and floating header/scroll controls are hidden. A search icon appears above the heading; supply `emptyIcon` to use another app-registered icon name or icon component.

Customize the copy with `emptyHeading`, `emptyDescription`, and `emptyActionLabel`. The orders example uses `emptyHeading="No orders found"` and `emptyDescription="Try changing the filters or search terms for this view"`.

## End-pinned inline row actions

Use `rowActionsCell` to render inline native Woopify controls in the generated action column:

```svelte
<DataTable {data} {columns} getRowId={(row) => String(row.id)} rowActionsLabel="Actions">
  {#snippet rowActionsCell({ row })}
    <ButtonGroup gap="none">
      {#snippet secondaryActions()}
        <Button icon={Eye} accessibilityLabel="View" onclick={() => view(row)} />
        <Button
          icon={Printer}
          accessibilityLabel="Print"
          disabled={!row.canPrint}
          onclick={() => print(row)}
        />
      {/snippet}
    </ButtonGroup>
  {/snippet}
</DataTable>
```

Import `Button` and `ButtonGroup` from Woopify and supply icons from your application's icon library. The snippet receives the original data object as `{ row }`. When both APIs are supplied, `rowActionsCell` takes precedence and the overflow menu is not rendered. Without a snippet, `rowActions` keeps its existing behavior.

The action column automatically fits the widest rendered action group plus cell padding and updates when content changes. No width prop or consumer CSS is required. The generated action column is pinned at logical inline-end (right in LTR, left in RTL), uses the existing pinned backgrounds, stacking and edge fades/cutouts, and stays pinned in the synchronized floating header. It is excluded from column visibility/reordering. Nested buttons/links do not activate row navigation. The action heading uses `rowActionsLabel` as its accessible label.

## Disabled row selection

Use `rowSelectionDisabled` to retain the native checkbox layout while disabling selection:

```svelte
<DataTable
  {data}
  {columns}
  getRowId={(row) => String(row.id)}
  rowSelectionDisabled={(row) => !row.canSelect}
/>
```

- Accepts a boolean (all rows) or predicate `(row) => boolean`.
- Disabled checkboxes remain rendered and accessible as disabled; cells do not disappear or shift.
- Select-all skips disabled rows and is disabled when no visible row can be selected.
- This disables selection only. Navigation and inline actions retain their own behavior; use each Button's `disabled` prop to disable an action.
- Controlled `selectedIds` remain application-owned: remove IDs yourself if changing eligibility should clear existing selections.

The playground includes inline-action mode, automatic action sizing, and a switch to disable selection for fulfilled orders.

## Rows per page in column options

Pass `rowsPerPageOptions={[25, 50, 100, 200]}` to opt into the segmented rows-per-page selector above Columns. It is hidden by default. At most five unique positive integer sizes are shown; invalid entries are ignored. `rowsPerPageLabel` customizes the label. Requires the built-in FilterBar/view-options panel to be enabled.

The selected value follows `pagination.pageSize`. Choosing a size resets `pageIndex` to 0 and calls `onpaginationchange`, including in manual/server mode. No request is made automatically.

## Locked first column

Opt in with `lockFirstColumn` to keep the first data column (for example, Order) visible and pinned, remove it from column options, and disable its sorting. The selection checkbox is not counted as a data column. Other columns remain sortable and configurable. Defaults to `false`.

```svelte
<DataTable {data} {columns} getRowId={(row) => String(row.id)} lockFirstColumn />
```

Existing controlled sorting entries for the locked column are ignored while the option is enabled; the application-owned sorting array is not rewritten. Turning it off restores the original sorting/configuration behavior.

## Content-fitting columns

Data columns automatically grow to fit their rendered header and current-page content, including badges and custom cells. `DataTableColumn.size` is a minimum width, not a forced clipping width. Status badges remain on one line; wider content increases horizontal table scrolling rather than wrapping rows. Pinned offsets and the floating header use the same measured widths. Measurements update when rendered content resizes.
