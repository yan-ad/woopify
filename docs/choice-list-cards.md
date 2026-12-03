# ChoiceList cards

Use `variant="card"` for full-row payment/method choices. The default `auto` variant remains unchanged.

```svelte
<ChoiceList
  variant="card"
  label="Choose Payment Method"
  required
  name="payment"
  bind:value
  options={[
    {
      value: 'credit',
      label: 'KA Credit',
      details: 'Remaining Credit 2.122.411',
      image: '/assets/credit.svg',
    },
    {
      value: 'qris',
      label: 'QRIS',
      details: 'Maximum Transaction Rp10.000.000',
      image: '/assets/qris.svg',
    },
  ]}
/>
```

Options accept `image` or `icon` (a Svelte SVG/icon component, not a string alias). Slotted Choice also accepts those props. Images are decorative alongside their text label. Cards preserve native radio/checkbox keyboard, form submission, disabled state, and multiple selection. Selection uses a primary-color border and soft tint; image assets remain app-owned. Example available under Forms → ChoiceList → Payment method cards.

Pass components directly with `icon: Wallet`. Customize the card selection indicator using a `checkIcon` snippet on ChoiceList (for options) or Choice (for slotted choices):

```svelte
<ChoiceList variant="card" {options}>
  {#snippet checkIcon({ value, selected, disabled })}
    {#if selected}<Icon type={CircleCheck} />{/if}
  {/snippet}
</ChoiceList>
```

The snippet is decorative and receives `{ value, selected, disabled }`; the native input remains the accessible selection control. Omit it to keep the existing border/tint-only indicator. Import Wallet/CircleCheck from your application's icon provider.

Disable the entire group with `<ChoiceList disabled ... />`, or individual cards through `options: [{ value, label, disabled: true }]` (and `<Choice disabled>` for slotted choices). Disabled cards retain their layout/selected value but use neutral colors, muted graphics, and cannot be changed. The payment example includes toggles for both disabled modes. Card insets use 12px at inline-start and 16px at inline-end to balance the graphic and trailing selection indicator.
