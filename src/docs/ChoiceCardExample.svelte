<script lang="ts">
  import Wallet from '@lucide/svelte/icons/wallet';
  import QrCode from '@lucide/svelte/icons/qr-code';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import ChoiceList from '../lib/components/forms/ChoiceList.svelte';
  import Icon from '../lib/components/content/Icon.svelte';
  import ExampleCard from './ExampleCard.svelte';
  let { index = 0 }: { index?: number } = $props();
  const options = [
    { value: 'credit', label: 'KA Credit', details: 'Remaining Credit 2.122.411', icon: Wallet },
    { value: 'qris', label: 'QRIS', details: 'Maximum Transaction Rp10.000.000', icon: QrCode },
  ];
  const source = `<scr${'ipt'} lang="ts">\n  import { ChoiceList, Icon } from '@yan-ad/woopify';\n  import { Wallet, QrCode, CircleCheck } from '@lucide/svelte';\n  const options = [\n    { value: 'credit', label: 'KA Credit', details: 'Remaining Credit 2.122.411', icon: Wallet },\n    { value: 'qris', label: 'QRIS', details: 'Maximum Transaction Rp10.000.000', icon: QrCode },\n  ];\n</scr${'ipt'}>\n\n<ChoiceList variant="card" label="Choose Payment Method" required name="payment" {options}>\n  {#snippet checkIcon({ selected })}\n    {#if selected}<Icon type={CircleCheck} />{/if}\n  {/snippet}\n</ChoiceList>`;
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
      <ChoiceList variant="card" label="Choose Payment Method" required name="payment" {options}>
        {#snippet checkIcon({ selected })}{#if selected}<Icon type={CircleCheck} />{/if}{/snippet}
      </ChoiceList>
    </div>
  {/snippet}
</ExampleCard>

<style>
  .payment-choices {
    inline-size: 100%;
  }
</style>
