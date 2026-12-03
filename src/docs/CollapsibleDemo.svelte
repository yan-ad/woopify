<script lang="ts">
  import { Collapsible, Section, Stack, Switch } from '../lib';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import ExampleCard from './ExampleCard.svelte';
  let open = $state(false);
  let disabled = $state(false);
  const code = $derived(
    `<scr${'ipt'} lang="ts">\n  import { Collapsible } from '@yan-ad/woopify';\n  let open = $state(${open});\n</scr${'ipt'}>\n\n<Collapsible heading="FFE-22260868579696 (#2714)" bind:open disabled={${disabled}}>\n  Seller Information: PT. Toko Test & Co\n</Collapsible>`,
  );
</script>

<p>
  Bordered disclosure panels for order details and other optional content. Native summary activation
  supports Enter/Space; children retain their state while collapsed.
</p>
<section id="docs-playground" tabindex="-1">
  <PlaygroundFrame
    {code}
    previewWidth="100%"
    onreset={() => {
      open = false;
      disabled = false;
    }}
  >
    <Collapsible heading="FFE-22260868579696 (#2714)" bind:open {disabled}
      ><div class="information">
        <span>Seller Information</span><span>PT. Toko Test &amp; Co (628954025943)</span><span
          >Shipping Information</span
        ><span>Rp54.500</span>
      </div></Collapsible
    >
    {#snippet properties()}<Switch label="open" bind:checked={open} /><Switch
        label="disabled"
        bind:checked={disabled}
      />{/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1">
  <h2>Properties</h2>
  <ul>
    <li><code>heading?: string</code> — trigger text.</li>
    <li><code>trigger?: Snippet</code> — custom noninteractive trigger content.</li>
    <li><code>open?: boolean</code> — bindable open state; defaults to false.</li>
    <li><code>defaultOpen?: boolean</code> — initial uncontrolled state.</li>
    <li><code>disabled?: boolean</code> — prevents user toggling.</li>
    <li><code>onopenchange?: (open: boolean) =&gt; void</code> — user/native state changes.</li>
    <li>
      <code>children?: Snippet</code>, <code>id?: string</code> — content and root identifier.
    </li>
  </ul>
</section>
<section id="docs-examples" tabindex="-1">
  <h2>Examples</h2>
  <ExampleCard
    index={0}
    example={{
      title: 'Order information',
      description:
        'Compose independent disclosures inside a Section. Multiple orders may remain open for comparison.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={'<Section heading="Order Information">\n  <Stack gap="base">\n    <Collapsible heading="FFE-22260868579696 (#2714)">Order details</Collapsible>\n    <Collapsible heading="FFE-22260866777456 (#2711)">Order details</Collapsible>\n  </Stack>\n</Section>'}
  >
    {#snippet preview()}<div class="example">
        <Section heading="Order Information"
          ><Stack gap="base"
            >{#each ['FFE-22260868579696 (#2714)', 'FFE-22260866777456 (#2711)', 'FFE-22251833950576 (#2630)'] as order}<Collapsible
                heading={order}
                ><div class="information">
                  <span>Seller Information</span><span>PT. Toko Test &amp; Co (628954025943)</span
                  ><span>Shipping Information</span><span>Rp54.500</span>
                </div></Collapsible
              >{/each}</Stack
          ></Section
        >
      </div>{/snippet}
  </ExampleCard>
</section>

<style>
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
    margin-block: 24px 16px;
  }
  .example {
    inline-size: 100%;
  }
  .information {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px 12px;
  }
  .information > :nth-child(even) {
    text-align: end;
    overflow-wrap: anywhere;
  }
</style>
