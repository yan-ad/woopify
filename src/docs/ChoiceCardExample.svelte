<script lang="ts">
  import Wallet from '@lucide/svelte/icons/wallet';
  import QrCode from '@lucide/svelte/icons/qr-code';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import ChoiceList from '../lib/components/forms/ChoiceList.svelte';
  import Switch from '../lib/components/forms/Switch.svelte';
  import Icon from '../lib/components/content/Icon.svelte';
  import ExampleCard from './ExampleCard.svelte';
  let { index = 0 }: { index?: number } = $props();
  let disabled = $state(false);
  let disableCredit = $state(false);
  const options = $derived([
    {
      value: 'credit',
      label: 'KA Credit',
      details: 'Remaining Credit 2.122.411',
      icon: Wallet,
      disabled: disableCredit,
    },
    { value: 'qris', label: 'QRIS', details: 'Maximum Transaction Rp10.000.000', icon: QrCode },
  ]);
  const source =
    $derived(`<scr${'ipt'} lang="ts">\n  import { ChoiceList, Icon } from '@yan-ad/woopify';\n  import { Wallet, QrCode, CircleCheck } from '@lucide/svelte';\n  let disabled = $state(false);
  let disableCredit = $state(false);
  const options = $derived([\n    { value: 'credit', label: 'KA Credit', details: 'Remaining Credit 2.122.411', icon: Wallet, disabled: ${disableCredit} },\n    { value: 'qris', label: 'QRIS', details: 'Maximum Transaction Rp10.000.000', icon: QrCode },\n  ];\n</scr${'ipt'}>\n\n<ChoiceList variant="card" label="Choose Payment Method" required name="payment" disabled={${disabled}} {options}>\n  {#snippet checkIcon({ selected })}\n    {#if selected}<Icon type={CircleCheck} />{/if}\n  {/snippet}\n</ChoiceList>`);
</script>

<ExampleCard
  {index}
  example={{
    title: 'Payment method cards',
    description:
      'Pass icon components directly and customize the selection indicator with a checkIcon snippet.',
    nodes: [],
    warnings: [],
    source: '',
  }}
  sourceCode={source}
>
  {#snippet preview()}
    <div class="payment-choices">
      <div class="demo-controls">
        <Switch label="Disable all payment options" bind:checked={disabled} /><Switch
          label="Disable KA Credit only"
          bind:checked={disableCredit}
        />
      </div>
      <ChoiceList
        variant="card"
        label="Choose Payment Method"
        required
        name="payment"
        {disabled}
        {options}
      >
        {#snippet checkIcon({ selected })}{#if selected}<Icon type={CircleCheck} />{/if}{/snippet}
      </ChoiceList>
    </div>
  {/snippet}
</ExampleCard>

<style>
  .demo-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-block-end: 12px;
  }
  .payment-choices {
    inline-size: 100%;
  }
</style>
