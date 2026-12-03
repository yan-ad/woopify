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

`mode` is `card-number` (default), `expiration`, or `security-code`. Bindable `value` contains raw digits; the visible control groups card digits or displays MM / YY. Security code is masked and limited to three digits for Visa/Mastercard cards by default; set `securityCodeLength={4}` for Amex. Leading zeros are preserved. `name` submits raw digits; form reset restores the initial value.

Local checks: Visa prefix 4; Mastercard prefixes 51–55 or 2221–2720; Amex prefixes 34/37 with 15 digits and 4–6–5 display grouping; Discover prefixes 6011, 65, 644–649 and 622126–622925 with 16–19 digits; JCB prefixes 3528–3589, 2131 and 1800 with 16–19 digits; network lengths and Luhn checksum; expiration month 01–12 and not before the current local month; security code matching `securityCodeLength` (3 by default, or 4). The entire expiration month is accepted. Unsupported brands are invalid. Prefix recognition is not proof that a full number is valid, nor proof that a card exists, is active, has funds or is authorized.

Props include standard field labels/details/error/disabled/readOnly/required, `placeholder`, `invalidMessage`, `oninput`, `onchange`, `onbrandchange(brand)`. Brand values: `visa`, `mastercard`, `amex`, `discover`, `jcb`, `unknown`. `brandIcon({ brand })` is an app-owned snippet for logos; without it the brand name is rendered as text. No branded artwork/provider assets are bundled. Browser autocomplete uses cc-number, cc-exp and cc-csc. Errors appear after blur/invalid submission; native constraint validation applies during submit. Optional empty inputs remain valid unless required.

## Production payments

Prefer your payment provider's hosted fields and tokenization. This UI is not a payment gateway or a PCI-compliance solution. Collecting PAN/CVV in your own DOM can expand PCI scope. Never persist CVV or log payment details; do not save these values in localStorage, analytics, ordinary WordPress options or diagnostic payloads. Use HTTPS and the provider's approved integration. This component makes no network requests or storage calls. The vendor example is prefilled with public test numbers only; user-entered values are never displayed elsewhere.

The documentation application supplies the user-provided Visa, Mastercard, Amex, Discover and JCB SVGs via `brandIcon`. These vendor assets remain docs-only; consuming applications supply their own approved logo snippet. Brand names are retained as the accessible label and fallback.

The “Prefilled vendor test cards” example shows all five detected brands immediately. These numbers are test fixtures, never real credentials; do not use them for live charges.
