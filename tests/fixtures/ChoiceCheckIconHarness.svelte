<script lang="ts">
  import ChoiceList from '../../src/lib/components/forms/ChoiceList.svelte';
  import Wallet from '@lucide/svelte/icons/wallet';
</script>

<ChoiceList
  variant="card"
  options={[
    { value: 'credit', label: 'Credit', icon: Wallet },
    { value: 'qris', label: 'QRIS', disabled: true },
  ]}
>
  {#snippet checkIcon({ value, selected, disabled })}
    <span data-check-for={value} data-selected={selected} data-disabled={disabled}
      >{selected ? 'Selected' : 'Not selected'}</span
    >
  {/snippet}
</ChoiceList>
