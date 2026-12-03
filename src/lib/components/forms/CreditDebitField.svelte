<script module lang="ts">
  import type { Snippet } from 'svelte';
  import type { BaseProps } from './props';
  import type { CardBrand, CreditDebitMode } from './credit-debit';
  export interface CreditDebitFieldProps extends BaseProps {
    mode?: CreditDebitMode;
    securityCodeLength?: 3 | 4;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    brandIcon?: Snippet<[{ brand: CardBrand }]>;
    invalidMessage?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
    onbrandchange?: (brand: CardBrand) => void;
  }
</script>

<script lang="ts">
  import FieldShell, { describedById } from './FieldShell.svelte';
  import { resetControl } from './props';
  import {
    cardDigits,
    detectCardBrand,
    formatCardValue,
    validCardNumber,
    validExpiration,
  } from './credit-debit';
  const uid = $props.id();
  let {
    id = uid,
    mode = 'card-number',
    securityCodeLength = 3,
    value = $bindable(''),
    defaultValue = '',
    label,
    labelAccessibilityVisibility,
    accessibilityLabel,
    details,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    placeholder,
    brandIcon,
    invalidMessage,
    oninput,
    onchange,
    onbrandchange,
  }: CreditDebitFieldProps = $props();
  // svelte-ignore state_referenced_locally
  const initial = cardDigits(value || defaultValue);
  // svelte-ignore state_referenced_locally
  if (!value && defaultValue) value = initial;
  const limit = $derived(
    mode === 'card-number' ? 19 : mode === 'security-code' ? securityCodeLength : 4,
  );
  const formatted = $derived(formatCardValue(cardDigits(value).slice(0, limit), mode));
  const brand = $derived(mode === 'card-number' ? detectCardBrand(value) : 'unknown');
  const title = $derived(
    label ??
      (mode === 'card-number'
        ? 'Card number'
        : mode === 'expiration'
          ? 'Expiration date'
          : 'Security code'),
  );
  let input: HTMLInputElement;
  let touched = $state(false);
  const message = $derived(
    !cardDigits(value)
      ? ''
      : mode === 'card-number'
        ? validCardNumber(value)
          ? ''
          : 'Enter a valid Visa, Mastercard, American Express, Discover or JCB number.'
        : mode === 'expiration'
          ? validExpiration(value)
            ? ''
            : 'Enter a valid, unexpired date (MM / YY).'
          : new RegExp(`^\\d{${securityCodeLength}}$`).test(value)
            ? ''
            : `Enter the ${securityCodeLength}-digit security code.`,
  );
  $effect(() => {
    input?.setCustomValidity(readOnly ? '' : message ? (invalidMessage ?? message) : '');
  });
  function deleteSeparator(event: KeyboardEvent) {
    if (disabled || readOnly || event.isComposing || !['Backspace', 'Delete'].includes(event.key))
      return;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    if (start !== end) return;
    const backward = event.key === 'Backspace';
    const adjacent = input.value[backward ? start - 1 : start];
    if (!adjacent || /\d/.test(adjacent)) return;
    let index = backward ? start - 1 : start;
    while (index >= 0 && index < input.value.length && !/\d/.test(input.value[index]))
      index += backward ? -1 : 1;
    if (index < 0 || index >= input.value.length) return;
    event.preventDefault();
    input.setRangeText('', backward ? index : start, backward ? start : index + 1, 'start');
    input.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: backward ? 'deleteContentBackward' : 'deleteContentForward',
      }),
    );
  }
  function edit(event: Event) {
    if (disabled || readOnly || (event as InputEvent).isComposing) return;
    const previousBrand = brand;
    const position = input.selectionStart ?? input.value.length;
    const digitPosition = cardDigits(input.value.slice(0, position)).length;
    value = cardDigits(input.value).slice(0, limit);
    const next = formatCardValue(value, mode);
    input.value = next;
    let caret = 0,
      seen = 0;
    while (caret < next.length && seen < digitPosition) {
      if (/\d/.test(next[caret])) seen++;
      caret++;
    }
    input.setSelectionRange(caret, caret);
    if (mode === 'card-number' && detectCardBrand(value) !== previousBrand)
      onbrandchange?.(detectCardBrand(value));
    oninput?.(event);
  }
</script>

<FieldShell
  {id}
  label={title}
  {labelAccessibilityVisibility}
  {details}
  error={error || (touched && value && message ? (invalidMessage ?? message) : undefined)}
  {required}
  {disabled}
>
  <div
    class="credit-debit-control"
    class:invalid={!!error || !!(touched && value && message)}
    class:disabled
    class:readonly={readOnly}
  >
    <input
      {id}
      bind:this={input}
      class="woopify-card-input"
      type={mode === 'security-code' ? 'password' : 'text'}
      value={formatted}
      {disabled}
      readonly={readOnly}
      {required}
      inputmode="numeric"
      autocomplete={mode === 'card-number'
        ? 'cc-number'
        : mode === 'expiration'
          ? 'cc-exp'
          : 'cc-csc'}
      placeholder={placeholder ??
        (mode === 'card-number'
          ? '0000 0000 0000 0000'
          : mode === 'expiration'
            ? 'MM / YY'
            : '•••')}
      aria-label={accessibilityLabel}
      aria-invalid={error || (touched && value && message) ? 'true' : undefined}
      aria-describedby={describedById(id, details, error || (touched && value && message))}
      oninput={edit}
      onkeydown={deleteSeparator}
      oncompositionend={edit}
      onchange={(event) => onchange?.(event)}
      onblur={() => (touched = true)}
      oninvalid={() => (touched = true)}
      use:resetControl={() => {
        value = initial;
        touched = false;
      }}
    />
    <input type="hidden" {name} value={cardDigits(value)} {disabled} />
    {#if mode === 'card-number' && brand !== 'unknown'}<span
        class="brand"
        aria-label={brand === 'visa'
          ? 'Visa'
          : brand === 'amex'
            ? 'American Express'
            : brand === 'discover'
              ? 'Discover'
              : brand === 'jcb'
                ? 'JCB'
                : 'Mastercard'}
        >{#if brandIcon}{@render brandIcon({ brand })}{:else}{brand === 'visa'
            ? 'VISA'
            : brand === 'amex'
              ? 'AMEX'
              : brand === 'discover'
                ? 'Discover'
                : brand === 'jcb'
                  ? 'JCB'
                  : 'Mastercard'}{/if}</span
      >{/if}
  </div>
</FieldShell>

<style>
  .credit-debit-control {
    display: flex;
    align-items: center;
    gap: 8px;
    min-inline-size: 0;
    min-block-size: 32px;
    padding-inline: 12px;
    border-radius: 12px;
    --card-field-background: #fff;
    background: var(--card-field-background);
    color: #101010;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
  }
  .credit-debit-control:focus-within {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 1px;
  }
  .credit-debit-control input.woopify-card-input,
  .credit-debit-control input.woopify-card-input:focus,
  .credit-debit-control input.woopify-card-input:focus-visible {
    appearance: none;
    box-sizing: border-box;
    flex: 1 1 0%;
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 32px;
    margin: 0;
    padding: 6px 0;
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    box-shadow: none;
    outline: none;
    font: inherit;
    line-height: 20px;
  }
  .credit-debit-control input.woopify-card-input:autofill {
    box-shadow: inset 0 0 0 1000px var(--card-field-background);
    color: inherit;
  }
  .credit-debit-control input.woopify-card-input:-webkit-autofill,
  .credit-debit-control input.woopify-card-input:-webkit-autofill:focus {
    -webkit-box-shadow: inset 0 0 0 1000px var(--card-field-background);
    -webkit-text-fill-color: currentColor;
    caret-color: currentColor;
  }
  .brand {
    display: inline-flex;
    flex: none;
    align-items: center;
    white-space: nowrap;
    padding-inline: 4px;
    font-size: 11px;
    font-weight: 700;
    color: #4a4a4a;
  }
  .invalid {
    box-shadow: 0 0 0 1px #b42318;
  }
  .disabled {
    color: #a6a6a6;
    --card-field-background: #f7f7f7;
  }
  .readonly {
    --card-field-background: #f7f7f7;
  }
</style>
