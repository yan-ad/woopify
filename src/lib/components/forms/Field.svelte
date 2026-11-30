<script lang="ts">
  import { tick } from 'svelte';
  import { focusControl } from './focus-control';
  import ColorPicker from './ColorPicker.svelte';
  import Popover from '../overlays/Popover.svelte';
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
  let colorOpen = $state(false);
  let passwordVisible = $state(false);
  const swatchId = `${generatedId}-swatch`;
  async function pickerEvent(type: 'input' | 'change') {
    await tick();
    control.dispatchEvent(new Event(type, { bubbles: true }));
  }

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

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {required}>
  <div
    use:focusControl={() => control}
    class="control"
    class:color-control={kind === 'color'}
    class:search-control={kind === 'search'}
    class:invalid={!!error}
    class:disabled
  >
    {#if icon && kind !== 'search'}<Icon type={icon} />{/if}
    {#if prefix || kind === 'money'}<span class="affix">{prefix || currencyMarker}</span>{/if}
    {#if kind === 'search'}<span aria-hidden="true" class="search-icon"
        ><svg viewBox="0 0 16 16" fill="none"
          ><circle cx="6.75" cy="6.75" r="4.75" /><path d="m10.25 10.25 3.5 3.5" /></svg
        ></span
      >{/if}
    {#if kind === 'color'}<button
        id={swatchId}
        class="swatch"
        type="button"
        aria-label="Choose color"
        aria-expanded={colorOpen}
        aria-controls={`${generatedId}-picker`}
        aria-haspopup="dialog"
        style:--swatch={/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)
          ? value
          : 'transparent'}
        disabled={disabled || readOnly}
        onclick={() => (colorOpen = !colorOpen)}
      ></button>{/if}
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
        use:resetControl={() => {
          value = initial;
          passwordVisible = false;
        }}
        type={kind === 'money'
          ? 'number'
          : kind === 'color' || (kind === 'password' && passwordVisible)
            ? 'text'
            : kind}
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
    {#if kind === 'password'}
      <button
        class="password-toggle"
        type="button"
        {disabled}
        aria-label={passwordVisible ? 'Hide password' : 'Show password'}
        aria-controls={id}
        onclick={() => (passwordVisible = !passwordVisible)}
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"
          ><path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" /><circle
            cx="10"
            cy="10"
            r="2.5"
          />{#if passwordVisible}<path d="m3 3 14 14" />{/if}</svg
        >
      </button>
    {/if}
    {#if suffix}<span class="affix">{suffix}</span>{/if}
    {#if accessory}{@render accessory()}{/if}
  </div>
</FieldShell>
{#if kind === 'color'}
  <Popover
    id={`${generatedId}-picker`}
    anchor={swatchId}
    open={colorOpen && !disabled && !readOnly}
    onhide={() => (colorOpen = false)}
    accessibilityLabel="Choose color"
  >
    <div class="color-picker-panel">
      <ColorPicker
        bind:value
        {alpha}
        disabled={disabled || readOnly}
        oninput={() => pickerEvent('input')}
        onchange={() => pickerEvent('change')}
      />
    </div>
  </Popover>
{/if}

<style>
  .control.search-control {
    padding-inline-start: 8px;
    gap: 4px;
  }
  .search-icon {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 20px;
    block-size: 20px;
    color: #606060;
  }
  .search-icon svg {
    inline-size: 16px;
    block-size: 16px;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  .search-control input::placeholder {
    color: #4a4a4a;
    opacity: 1;
  }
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
    outline: none;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #5083f0,
      0 0 0 3px rgb(53 115 246 / 6%),
      0 4px 20px 2px rgb(53 115 246 / 6%),
      inset 0 0 8px 1px rgb(53 115 246 / 5%);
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
    border-radius: inherit;
  }
  textarea {
    resize: none;
    overflow: auto;
  }
  .affix {
    @apply shrink-0 text-sm text-zinc-500;
  }
  .color-control {
    padding-inline-start: 6px;
    gap: 4px;
  }
  button.swatch {
    flex: none;
    inline-size: 20px;
    block-size: 20px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--swatch);
    box-shadow: inset 0 0 0 1px #0000000d;
    cursor: pointer;
  }
  .swatch:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  .swatch:disabled {
    cursor: default;
  }
  .color-picker-panel {
    padding: 12px;
  }
  @media (forced-colors: active) {
    .control:focus-within {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
  .password-toggle {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 20px;
    block-size: 24px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #606060;
    cursor: pointer;
  }
  .password-toggle svg {
    inline-size: 20px;
    block-size: 20px;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .password-toggle:hover:not(:disabled) {
    color: #101010;
  }
  .password-toggle:focus-visible {
    outline: 2px solid #5083f0;
    outline-offset: 1px;
  }
  .password-toggle:disabled {
    cursor: default;
    color: #a6a6a6;
  }
  input[type='password']::-ms-reveal {
    display: none;
  }
</style>
