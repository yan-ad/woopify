<script lang="ts">
  import DataTable from '../../src/lib/components/layout/DataTable.svelte';
  import Button from '../../src/lib/components/actions/Button.svelte';
  import ButtonGroup from '../../src/lib/components/actions/ButtonGroup.svelte';
  let {
    showPrint = true,
    view,
    print,
    navigate,
  }: {
    showPrint?: boolean;
    view: (row: { id: string; canPrint: boolean }) => void;
    print: () => void;
    navigate: () => void;
  } = $props();
  const data = [{ id: '42', canPrint: false }];
</script>

<DataTable
  {data}
  columns={[
    { id: 'id', header: 'Order', size: 200 },
    { id: 'canPrint', header: 'Printable', size: 400 },
  ]}
  getRowId={(row) => row.id}
  rowActionsLabel="Actions"
  onrowclick={navigate}
  rowActions={[{ label: 'Legacy action', onClick: print }]}
>
  {#snippet rowActionsCell({ row })}
    <ButtonGroup gap="none">
      {#snippet secondaryActions()}
        <Button icon="eye" accessibilityLabel="View" onclick={() => view(row)} />
        {#if showPrint}<Button
            icon="print"
            accessibilityLabel="Print"
            disabled={!row.canPrint}
            onclick={print}
          />{/if}
      {/snippet}
    </ButtonGroup>
  {/snippet}
</DataTable>
