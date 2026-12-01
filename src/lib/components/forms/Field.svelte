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
    currencyCode = 'auto',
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
      return new Intl.NumberFormat(locale ?? 'en-US', {
        style: 'currency',
        currency: currencyCode === 'auto' ? 'USD' : currencyCode,
      });
    } catch {
      return undefined;
    }
  });
  const currencyMarker = $derived(
    currencyCode === 'auto' || !currencyCode
      ? ''
      : currencyCode.toUpperCase() === 'SGD'
        ? 'S$'
        : (currency?.formatToParts(0).find((part) => part.type === 'currency')?.value ??
          currencyCode),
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
  function increment(direction: number) {
    if (disabled || readOnly || !(control instanceof HTMLInputElement)) return;
    const before = control.value;
    // stepUp/stepDown provide native decimal alignment without showing native spinner UI.
    const originalStep = control.getAttribute('step');
    if (originalStep === 'any') control.step = '1';
    try {
      if (direction > 0) control.stepUp();
      else control.stepDown();
    } finally {
      if (originalStep === 'any') control.step = 'any';
    }
    if (control.value !== before) {
      control.dispatchEvent(new Event('input', { bubbles: true }));
      control.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {required} {disabled}>
  <div
    use:focusControl={() => control}
    class="control"
    class:multiline={kind === 'textarea'}
    class:color-control={kind === 'color'}
    class:search-control={kind === 'search'}
    class:number-control={kind === 'number' || kind === 'money'}
    class:readonly={readOnly}
    class:invalid={!!error}
    class:disabled
  >
    {#if icon && kind !== 'search'}<Icon type={icon} />{/if}
    {#if prefix || (kind === 'money' && currencyMarker)}<span class="affix"
        >{prefix || currencyMarker}</span
      >{/if}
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
        class="woopify-input"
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
        class="woopify-input"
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
        <Icon type={passwordVisible ? 'hide' : 'view'} />
      </button>
    {/if}
    {#if suffix}<span class="affix">{suffix}</span>{/if}
    {#if kind === 'number' || kind === 'money'}
      <span class="number-stepper">
        <button
          type="button"
          aria-label="Increase value"
          aria-controls={id}
          disabled={disabled ||
            readOnly ||
            (value !== '' && max !== undefined && Number(value) >= Number(max))}
          onclick={() => increment(1)}
          ><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 9 3-3 3 3" /></svg></button
        >
        <button
          type="button"
          aria-label="Decrease value"
          aria-controls={id}
          disabled={disabled ||
            readOnly ||
            (value !== '' && min !== undefined && Number(value) <= Number(min))}
          onclick={() => increment(-1)}
          ><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 7 3 3 3-3" /></svg></button
        >
      </span>
    {/if}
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
    outline: 0;
    @apply flex items-center gap-2 bg-white px-3;
    border-radius: 12px;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
    min-height: 30px;
  }
  .control:not(.multiline) {
    min-height: 32px;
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
    background: #fff;
    color: #a6a6a6;
    box-shadow: 0 0 0 1px #00000014;
  }
  .control.readonly:not(.disabled) {
    background: #f7f7f7;
    color: #606060;
    box-shadow: none;
  }
  input.woopify-input,
  textarea.woopify-input {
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
  .password-toggle :global(span) {
    color: inherit !important;
  }
  .password-toggle :global(svg) {
    inline-size: 20px;
    block-size: 20px;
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
  .control.number-control {
    padding-inline-end: 4px;
  }
  .control.number-control input.woopify-input[type='number'] {
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .control.number-control input.woopify-input[type='number']::-webkit-inner-spin-button,
  .control.number-control input.woopify-input[type='number']::-webkit-outer-spin-button {
    appearance: none;
    -webkit-appearance: none;
    display: none;
    margin: 0;
  }
  .number-stepper {
    display: flex;
    flex-direction: column;
    flex: none;
    width: 20px;
    height: 24px;
    border-radius: 8px;
    background: #0000000d;
  }
  .number-stepper button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 12px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #606060;
    cursor: pointer;
  }
  .number-stepper svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .number-stepper button:hover:not(:disabled) {
    background: #00000014;
    color: #101010;
  }
  .number-stepper button:focus-visible {
    outline: 2px solid #5083f0;
    outline-offset: 1px;
    z-index: 1;
  }
  .number-stepper button:disabled {
    color: #a6a6a6;
    cursor: default;
  }

  .control.invalid:focus-within {
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #ff394b,
      0 0 0 3px rgb(235 0 20 / 8%),
      0 4px 20px 2px rgb(235 0 20 / 6%),
      inset 0 0 8px 1px rgb(216 59 78 / 5%);
  }

  .control input.woopify-input,
  .control textarea.woopify-input {
    appearance: none;
    margin: 0;
    min-height: 0;
    box-shadow: none;
    outline: none;
    background: transparent;
    color: inherit;
    border: 0;
    vertical-align: middle;
  }
  .control input.woopify-input:focus,
  .control textarea.woopify-input:focus {
    border: 0;
    box-shadow: none;
    outline: none;
  }
  .control input.woopify-input:disabled,
  .control textarea.woopify-input:disabled {
    background: transparent;
    color: inherit;
    opacity: 1;
    -webkit-text-fill-color: currentColor;
  }
</style>
