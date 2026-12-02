<script lang="ts">
  import {
    DataTable,
    Button,
    ButtonGroup,
    Switch,
    NumberField,
    type DataTableColumn,
    useToast,
  } from '../lib';
  import CodePanel from './CodePanel.svelte';
  let pageSizeChoices = $state(false);
  let inlineActions = $state(false);
  let disableSelection = $state(false);
  let inlineActionsWidth = $state('160');
  let { showDocs = false }: { showDocs?: boolean } = $props();
  type Order = {
    id: string;
    date: string;
    customer: string;
    channel: string;
    total: number;
    payment: string;
    fulfillment: string;
    items: string;
    delivery: string;
    method: string;
    tags: string;
  };
  const toast = useToast();
  const data: Order[] = Array.from({ length: 125 }, (_, index) => ({
    id: `#${2785 - index}`,
    date: `2026-11-${String(30 - Math.floor(index / 15)).padStart(2, '0')} 15:20`,
    customer: index < 4 ? 'adireprobug' : 'adi automation',
    channel: 'Online Store',
    total: 105800 + index * 10,
    payment: 'Paid',
    fulfillment: index % 3 === 1 ? 'Fulfilled' : 'Unfulfilled',
    items: '1 item',
    delivery: index % 5 === 1 ? 'Out for delivery' : index % 5 === 3 ? 'Tracking added' : '',
    method: index % 2 ? 'SPX - Economy (Insurance)' : 'ID Express - iDlite (Insurance)',
    tags: index % 3 ? '' : 'Priority',
  }));
  const columns: DataTableColumn<Order>[] = [
    { id: 'id', header: 'Order', size: 76 },
    {
      id: 'date',
      header: 'Date',
      size: 158,
      format: (value) => {
        const [date, time] = String(value).split(' ');
        return `${new Date(date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${time}`;
      },
    },
    { id: 'customer', header: 'Customer', size: 140 },
    { id: 'channel', header: 'Channel', size: 116 },
    {
      id: 'total',
      header: 'Total',
      size: 126,
      align: 'end',
      format: (value) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(
          Number(value),
        ),
    },
    {
      id: 'payment',
      header: 'Payment status',
      size: 116,
      badge: (value) => ({ label: String(value), icon: 'circle' }),
    },
    {
      id: 'fulfillment',
      header: 'Fulfillment status',
      size: 136,
      badge: (value) => ({
        label: String(value),
        tone: value === 'Unfulfilled' ? 'caution' : 'auto',
        icon: value === 'Unfulfilled' ? 'box' : 'circle',
      }),
    },
    { id: 'items', header: 'Items', size: 78 },
    {
      id: 'delivery',
      header: 'Delivery status',
      size: 154,
      badge: (value) => ({
        label: String(value),
        tone: value === 'Out for delivery' ? 'info' : 'auto',
        icon: value ? 'delivery' : undefined,
      }),
    },
    { id: 'method', header: 'Delivery method', size: 242 },
    { id: 'tags', header: 'Tags', size: 120 },
  ];
  const code = $derived(
    `<script lang="ts">\n  import { DataTable, Button, ButtonGroup, type DataTableColumn } from '@yan-ad/woopify';\n  type Order = { id: string; customer: string; status: string; fulfillment: string };\n  const data: Order[] = [\n    { id: '#2785', customer: 'Jane Smith', status: 'Paid', fulfillment: 'Fulfilled' },\n  ];\n  const columns: DataTableColumn<Order>[] = [\n    { id: 'id', header: 'Order', size: 110 },\n    { id: 'customer', header: 'Customer', size: 200 },\n    { id: 'status', header: 'Status', badge: value => ({ label: String(value) }) },\n  ];\n<` +
      `/script>\n\n<DataTable {data} {columns} getRowId={row => row.id}\n  rowsPerPageOptions={${pageSizeChoices ? '[25, 50, 100, 200]' : '[]'}}\n  rowSelectionDisabled={${disableSelection ? '(row) => row.fulfillment === "Fulfilled"' : 'false'}}` +
      (inlineActions
        ? ` rowActionsSize={${Number(inlineActionsWidth)}}>\n  {#snippet rowActionsCell({ row })}\n    <ButtonGroup gap="none">\n      <Button icon="eye" accessibilityLabel="View" onclick={() => console.log(row)} />\n      <Button icon="print" accessibilityLabel="Print" onclick={() => console.log(row)} />\n    </ButtonGroup>\n  {/snippet}\n</DataTable>`
        : `\n  rowActions={[{ label: 'View order', onClick: row => console.log(row) }]} />`),
  );
</script>

{#snippet inlineActionCell({ row }: { row: Order })}
  <ButtonGroup gap="none" accessibilityLabel={`Actions for ${row.id}`}>
    {#snippet secondaryActions()}
      <Button
        icon="eye"
        accessibilityLabel={`View ${row.id}`}
        onclick={() => toast.show(`Opening ${row.id}`)}
      />
      <Button
        icon="print"
        accessibilityLabel={`Print ${row.id}`}
        onclick={() => toast.show(`Printing ${row.id}`)}
      />
    {/snippet}
  </ButtonGroup>
{/snippet}

{#if showDocs}
  <p>
    TanStack Table powers sorting, pagination, selection, column ordering and visibility. Checkbox
    and the first data column stay pinned left; row actions stay pinned right. Scroll horizontally
    to test them.
  </p>
{/if}
<div class="demo-controls">
  <Switch label="Rows per page options" bind:checked={pageSizeChoices} />
  <Switch label="Inline pinned row actions" bind:checked={inlineActions} />
  <NumberField
    label="Inline action width"
    min={44}
    bind:value={inlineActionsWidth}
    disabled={!inlineActions}
  />
  <Switch label="Disable selection for fulfilled orders" bind:checked={disableSelection} />
</div>
<DataTable
  rowsPerPageOptions={pageSizeChoices ? [25, 50, 100, 200] : []}
  rowSelectionDisabled={disableSelection ? (row) => row.fulfillment === 'Fulfilled' : false}
  rowActionsSize={inlineActions ? Number(inlineActionsWidth) : undefined}
  rowActionsCell={inlineActions ? inlineActionCell : undefined}
  emptyHeading="No orders found"
  emptyDescription="Try changing the filters or search terms for this view"
  {data}
  {columns}
  getRowId={(row) => row.id}
  onrowclick={(row) => toast.show(`Opening ${row.id}`)}
  sorting={[{ id: 'date', desc: true }]}
  filters={[
    {
      key: 'fulfillment',
      label: 'Fulfillment',
      type: 'options',
      options: [
        { value: 'Fulfilled', label: 'Fulfilled' },
        { value: 'Unfulfilled', label: 'Unfulfilled' },
      ],
    },
    { key: 'customer', label: 'Customer', type: 'values', spaced: true },
    { key: 'date', label: 'Period', type: 'dateRange' },
  ]}
  rowActions={[
    { label: 'View order', icon: 'view', onClick: (row) => toast.show(`Opening ${row.id}`) },
    { label: 'Archive order', icon: 'archive', onClick: (row) => toast.show(`Archived ${row.id}`) },
  ]}
/>
{#if showDocs}
  <section aria-label="DataTable documentation">
    <h2>Usage</h2>
    <CodePanel {code} />
    <h2>Server queries</h2>
    <p>
      Set <code>manual</code> and <code>rowCount</code>, bind sorting/pagination/filterValues, and
      connect their change callbacks to your fetch layer or TanStack Query. Rows passed to the
      component must already reflect the server query. See <code>docs/data-table.md</code> for the complete
      API.
    </p>
  </section>
{/if}

<style>
  .demo-controls {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-block-end: 16px;
  }
  p {
    font-size: 14px;
    line-height: 1.7;
    color: #4a4a4a;
  }
  h2 {
    margin-top: 28px;
  }
</style>
