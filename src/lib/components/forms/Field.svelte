<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import FieldShell from './FieldShell.svelte';
  import Icon from '../content/Icon.svelte';
  import { resetControl, dateAllowed, type FieldProps } from './props';
  const generatedId = $props.id();
  let {
    kind = 'text',
    id = generatedId,
    label,
    labelAccessibilityVisibility,
    accessibilityLabel,
    details,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    defaultValue = '',
    value = $bindable(defaultValue),
    placeholder,
    autocomplete,
    maxLength,
    minLength,
    prefix,
    suffix,
    icon,
    accessory,
    min,
    max,
    step,
    inputMode,
    rows = 4,
    currencyCode = 'USD',
    locale,
    alpha = false,
    allow,
    disallow,
    allowDays,
    disallowDays,
    oninput,
    onchange,
    onfocus,
    onblur,
    oninvalid,
  }: FieldProps & { kind?: string } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value;
  // Keep the bound value numeric; localize the currency marker without changing form submission.
  const currency = $derived.by(() => {
    if (kind !== 'money') return undefined;
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode === 'auto' ? 'USD' : currencyCode,
      });
    } catch {
      return undefined;
    }
  });
  const currencyMarker = $derived(
    currency?.formatToParts(0).find((part) => part.type === 'currency')?.value ?? currencyCode,
  );
  const currencyStep = $derived(10 ** -(currency?.resolvedOptions().maximumFractionDigits ?? 2));
  let control = $state<HTMLInputElement | HTMLTextAreaElement>(undefined!);
  const described = $derived(
    [details ? `${id}-details` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') ||
      undefined,
  );
  function update(e: Event) {
    value = (e.currentTarget as HTMLInputElement).value;
    if (kind === 'date')
      control.setCustomValidity(
        value && !dateAllowed(value, allow, disallow, allowDays, disallowDays)
          ? 'Choose an allowed date.'
          : '',
      );
    oninput?.(e);
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error}>
  <div class="control" class:invalid={!!error} class:disabled>
    {#if icon}<Icon type={icon} />{/if}
    {#if prefix || kind === 'money'}<span class="affix">{prefix || currencyMarker}</span>{/if}
    {#if kind === 'search'}<span aria-hidden="true" class="affix">⌕</span>{/if}
    {#if kind === 'color'}<input
        class="swatch"
        type="color"
        aria-label="Choose color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'}
        disabled={disabled || readOnly}
        oninput={(e) => {
          value = e.currentTarget.value;
          oninput?.(e);
        }}
        {onchange}
      />{/if}
    {#if kind === 'textarea'}
      <textarea
        bind:this={control}
        use:resetControl={() => (value = initial)}
        {id}
        {name}
        {disabled}
        readonly={readOnly}
        {required}
        {placeholder}
        {rows}
        maxlength={maxLength}
        minlength={minLength}
        autocomplete={autocomplete as 'on' | 'off'}
        aria-label={accessibilityLabel}
        aria-describedby={described}
        aria-invalid={error ? 'true' : undefined}
        {value}
        oninput={update}
        {onchange}
        {onfocus}
        {onblur}
        {oninvalid}></textarea>
    {:else}
      <input
        bind:this={control}
        use:resetControl={() => (value = initial)}
        type={kind === 'money' ? 'number' : kind === 'color' ? 'text' : kind}
        {id}
        {name}
        {disabled}
        readonly={readOnly}
        {required}
        {placeholder}
        maxlength={maxLength}
        minlength={minLength}
        {min}
        {max}
        step={step ?? (kind === 'money' ? currencyStep : undefined)}
        inputmode={inputMode ?? (kind === 'money' ? 'decimal' : undefined)}
        autocomplete={autocomplete as HTMLInputAttributes['autocomplete']}
        aria-label={accessibilityLabel}
        aria-describedby={described}
        aria-invalid={error ? 'true' : undefined}
        {value}
        oninput={update}
        {onchange}
        {onfocus}
        {onblur}
        {oninvalid}
      />
    {/if}
    {#if suffix}<span class="affix">{suffix}</span>{/if}
    {#if accessory}{@render accessory()}{/if}
  </div>
</FieldShell>

<style>
  @reference 'tailwindcss';
  .control {
    @apply flex items-center gap-2 bg-white px-3;
    border-radius: 12px;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
    min-height: 30px;
  }
  .control:focus-within {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  .invalid {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  .disabled {
    @apply opacity-50 bg-zinc-100;
  }
  input,
  textarea {
    @apply min-w-0 w-full bg-transparent outline-none;
    color: inherit;
    border: 0;
    padding: 5px 0;
    box-sizing: border-box;
    font: inherit;
  }
  textarea {
    @apply resize-y;
  }
  .affix {
    @apply shrink-0 text-sm text-zinc-500;
  }
  input.swatch {
    @apply w-7 h-7 shrink-0 cursor-pointer p-0 border-0;
  }
</style>
