<script lang="ts">
  import { CreditDebitField, Select, Switch } from '../lib';
  import type { CreditDebitMode } from '../lib';
  import CardBrandLogo from './CardBrandLogo.svelte';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import ExampleCard from './ExampleCard.svelte';
  let mode = $state<CreditDebitMode>('card-number');
  let disabled = $state(false);
  let readOnly = $state(false);
  let required = $state(false);
  const sampleCards = [
    { brand: 'Visa', number: '4242424242424242' },
    { brand: 'Mastercard', number: '5555555555554444' },
    { brand: 'American Express', number: '378282246310005' },
    { brand: 'Discover', number: '6011111111111117' },
    { brand: 'JCB', number: '3530111333300000' },
  ];
  const code = $derived(
    `<CreditDebitField mode="${mode}" disabled={${disabled}} readOnly={${readOnly}} required={${required}} />`,
  );
</script>

<p>
  Locally formatted Visa/Mastercard/Amex/Discover/JCB fields. Brand detection uses card prefixes;
  number validation uses length and Luhn. These checks cannot confirm card ownership, activation,
  funds or payment authorization.
</p>
<section id="docs-playground" tabindex="-1">
  <PlaygroundFrame
    {code}
    onreset={() => {
      mode = 'card-number';
      disabled = false;
      readOnly = false;
      required = false;
    }}
  >
    {#key mode}<CreditDebitField {mode} {disabled} {readOnly} {required}
        >{#snippet brandIcon({ brand })}<CardBrandLogo {brand} />{/snippet}</CreditDebitField
      >{/key}
    {#snippet properties()}<Select
        label="mode"
        bind:value={mode}
        options={[
          { value: 'card-number', label: 'Card number' },
          { value: 'expiration', label: 'Expiration (MM / YY)' },
          { value: 'security-code', label: 'Security code' },
        ]}
      /><Switch label="disabled" bind:checked={disabled} /><Switch
        label="readOnly"
        bind:checked={readOnly}
      /><Switch label="required" bind:checked={required} />{/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1">
  <h2>Properties</h2>
  <p>
    Set <code>{'securityCodeLength={4}'}</code> for Amex; the default is 3 for Visa/Mastercard. Vendor
    SVGs are supplied by this docs app through brandIcon.
  </p>
  <ul>
    <li><code>mode</code>: card-number (default), expiration, security-code.</li>
    <li>
      <code>value</code> (bindable) / <code>defaultValue</code>: raw digits; display formatting is
      automatic.
    </li>
    <li>
      Standard field props: label, accessibilityLabel, labelAccessibilityVisibility, details, error,
      disabled, readOnly, required, name, id, placeholder.
    </li>
    <li><code>invalidMessage</code>: override the local validation message.</li>
    <li>
      <code>oninput</code>, <code>onchange</code>: native events. <code>onbrandchange(brand)</code>:
      visa, mastercard, amex, discover, jcb or unknown.
    </li>
    <li>
      <code>{'brandIcon({ brand })'}</code>: app-owned logo/icon snippet; falls back to a plain
      brand name.
    </li>
  </ul>
</section>
<section id="docs-examples" tabindex="-1">
  <h2>Examples</h2>
  <ExampleCard
    index={0}
    example={{
      title: 'Card details',
      description:
        'Three modes share formatting, field states and local constraint validation. Use provider test credentials only in development.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={'<CreditDebitField label="Card number" />\n<CreditDebitField mode="expiration" />\n<CreditDebitField mode="security-code" />'}
  >
    {#snippet preview()}<div class="fields">
        <CreditDebitField
          >{#snippet brandIcon({ brand })}<CardBrandLogo {brand} />{/snippet}</CreditDebitField
        ><CreditDebitField mode="expiration" /><CreditDebitField mode="security-code" />
      </div>{/snippet}
  </ExampleCard>
  <ExampleCard
    index={1}
    example={{
      title: 'Prefilled vendor test cards',
      description:
        'Public test numbers only—not real payment credentials. Each field detects its brand locally and displays the app-supplied logo.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={sampleCards
      .map(
        (
          card,
        ) => `<CreditDebitField label="${card.brand} — test card" defaultValue="${card.number}">
  {#snippet brandIcon({ brand })}<CardBrandLogo {brand} />{/snippet}
</CreditDebitField>`,
      )
      .join('\n\n')}
  >
    {#snippet preview()}<div class="fields">
        {#each sampleCards as card}<CreditDebitField
            label={`${card.brand} — test card`}
            defaultValue={card.number}
            >{#snippet brandIcon({ brand })}<CardBrandLogo {brand} />{/snippet}</CreditDebitField
          >{/each}
      </div>{/snippet}
  </ExampleCard>
</section>
<p>
  For production payments prefer your provider’s PCI-compliant hosted fields/tokenization. This
  component does not process payments, make network requests, persist values, or provide PCI
  compliance. Never store/log CVV or card numbers in analytics, localStorage, or ordinary WordPress
  settings. Only the vendor example starts with public test numbers; entered values are never logged
  or displayed elsewhere.
</p>

<style>
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
  }
  .fields {
    display: grid;
    gap: 16px;
    inline-size: 100%;
    max-inline-size: 420px;
  }
</style>
