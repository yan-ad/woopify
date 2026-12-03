# Credit / Debit Field

Forms → Credit / Debit Field (`/credit-debit-field`) includes playground, properties and examples.

```svelte
<script lang="ts">
  import { CreditDebitField } from '@yan-ad/woopify';
  let number = $state('');
  let expiration = $state('');
  let securityCode = $state('');
</script>

<CreditDebitField bind:value={number} required />
<CreditDebitField mode="expiration" bind:value={expiration} required />
<CreditDebitField mode="security-code" bind:value={securityCode} required />
```

`mode` is `card-number` (default), `expiration`, or `security-code`. Bindable `value` contains raw digits; the visible control groups card digits or displays MM / YY. Security code is masked and limited to three digits for supported Visa/Mastercard cards. Leading zeros are preserved. `name` submits raw digits; form reset restores the initial value.

Local checks: Visa prefix 4; Mastercard prefixes 51–55 or 2221–2720; network lengths and Luhn checksum; expiration month 01–12 and not before the current local month; three-digit security code. The entire expiration month is accepted. Unsupported brands are invalid. Prefix recognition is not proof that a full number is valid, nor proof that a card exists, is active, has funds or is authorized.

Props include standard field labels/details/error/disabled/readOnly/required, `placeholder`, `invalidMessage`, `oninput`, `onchange`, `onbrandchange(brand)`. Brand values: `visa`, `mastercard`, `unknown`. `brandIcon({ brand })` is an app-owned snippet for logos; without it the brand name is rendered as text. No branded artwork/provider assets are bundled. Browser autocomplete uses cc-number, cc-exp and cc-csc. Errors appear after blur/invalid submission; native constraint validation applies during submit. Optional empty inputs remain valid unless required.

## Production payments

Prefer your payment provider's hosted fields and tokenization. This UI is not a payment gateway or a PCI-compliance solution. Collecting PAN/CVV in your own DOM can expand PCI scope. Never persist CVV or log payment details; do not save these values in localStorage, analytics, ordinary WordPress options or diagnostic payloads. Use HTTPS and the provider's approved integration. This component makes no network requests or storage calls. Examples start empty and never display entered values elsewhere.
