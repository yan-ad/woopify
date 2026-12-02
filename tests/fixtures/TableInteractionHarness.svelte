<script lang="ts">
  import Table from '../../src/lib/components/layout/Table.svelte';
  import TableBody from '../../src/lib/components/layout/TableBody.svelte';
  import TableRow from '../../src/lib/components/layout/TableRow.svelte';
  import TableCell from '../../src/lib/components/layout/TableCell.svelte';
  let { loading = false, activate }: { loading?: boolean; activate: () => void } = $props();
</script>

<Table {loading}
  ><TableBody
    ><TableRow clickDelegate="row-action"
      ><TableCell><button id="row-action" onclick={activate}>Open order</button></TableCell
      ><TableCell
        ><span>Order details</span><input aria-label="Select order" type="checkbox" /></TableCell
      ></TableRow
    ></TableBody
  ></Table
>
