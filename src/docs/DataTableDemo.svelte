<script lang="ts">
  import { DataTable, type DataTableColumn, useToast } from '../lib';
  import CodePanel from './CodePanel.svelte';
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
  const code =
    `<script lang="ts">\n  import { DataTable, type DataTableColumn } from '@yan-ad/woopify';\n  type Order = { id: string; customer: string; status: string };\n  const data: Order[] = [\n    { id: '#2785', customer: 'Jane Smith', status: 'Paid' },\n  ];\n  const columns: DataTableColumn<Order>[] = [\n    { id: 'id', header: 'Order', size: 110 },\n    { id: 'customer', header: 'Customer', size: 200 },\n    { id: 'status', header: 'Status', badge: value => ({ label: String(value) }) },\n  ];\n<` +
    `/script>\n\n<DataTable {data} {columns} getRowId={row => row.id}\n  rowActions={[{ label: 'View order', onClick: row => console.log(row) }]} />`;
</script>

{#if showDocs}
  <p>
    TanStack Table powers sorting, pagination, selection, column ordering and visibility. Checkbox
    and the first data column stay pinned left; row actions stay pinned right. Scroll horizontally
    to test them.
  </p>
{/if}
<DataTable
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
  p {
    font-size: 14px;
    line-height: 1.7;
    color: #4a4a4a;
  }
  h2 {
    margin-top: 28px;
  }
</style>
