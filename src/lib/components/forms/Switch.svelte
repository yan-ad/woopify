<script lang="ts">
  import type { BaseProps } from './props';
  import { resetControl } from './props';
  import Icon from '../content/Icon.svelte';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label,
    accessibilityLabel,
    labelAccessibilityVisibility = 'visible',
    details,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    value = 'on',
    defaultChecked = false,
    checked = $bindable(defaultChecked),
    onchange,
    oninput,
    onblur,
  }: BaseProps & {
    value?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    onchange?: (event: Event) => void;
    oninput?: (event: Event) => void;
    onblur?: (event: FocusEvent) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = checked;
  const message = $derived(error || details);
</script>

<div class="wrapper" class:disabled class:error={!!error}>
  <label for={id}>
    <input
      {id}
      type="checkbox"
      role="switch"
      {...{ switch: '' }}
      {name}
      {value}
      {disabled}
      {required}
      bind:checked
      use:resetControl={() => {
        checked = initial;
      }}
      aria-label={accessibilityLabel}
      aria-describedby={message ? `${id}-description` : undefined}
      aria-invalid={error ? true : undefined}
      aria-readonly={readOnly || undefined}
      onclick={(event) => {
        if (readOnly) event.preventDefault();
      }}
      {oninput}
      {onchange}
      {onblur}
    />
    {#if label}<span class:exclusive={labelAccessibilityVisibility === 'exclusive'}
        >{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}</span
      >{/if}
  </label>
  {#if message}
    <div id={`${id}-description`} class="description" aria-live={error ? 'polite' : undefined}>
      {#if error}<span class="error-icon"><Icon type="alert-circle" size="small" /></span>{/if}
      <span
        >{#if typeof message === 'string'}{message}{:else}{@render message()}{/if}</span
      >
    </div>
  {/if}
</div>

<style>
  @reference 'tailwindcss';
  .wrapper {
    display: grid;
    color: #101010;
    font-family: ShopifyInter, Inter, ui-sans-serif, system-ui, sans-serif;
    font-size: 13px;
    font-weight: 400;
    line-height: 20px;
  }
  :dir(rtl) input:not(:checked)::before {
    transform: translateX(1px);
  }
  input:not(:checked)::before {
    transform: translateX(-1px);
  }
  label {
    display: flex;
    align-items: center;
    justify-self: start;
    gap: 8px;
    padding-block: 4px;
    cursor: pointer;
  }
  input {
    appearance: none;
    -webkit-appearance: none;
    display: flex;
    align-items: center;
    flex: 0 0 32px;
    box-sizing: border-box;
    inline-size: 32px;
    block-size: 16px;
    margin: 0;
    padding: 0 2px;
    border: 1px solid #8c8c8c;
    border-radius: 9999px;
    background: #fff;
    cursor: inherit;
    transition:
      background-color 150ms ease,
      border-color 150ms ease;
  }
  input::before {
    content: '';
    display: block;
    flex-shrink: 0;
    inline-size: 16px;
    block-size: 12px;
    border-radius: 9999px;
    background: #606060;
    transform: translateX(0);
    transition:
      transform 150ms ease,
      background-color 150ms ease;
  }
  input:checked {
    background: var(--woopify-primary, #101010);
    border-color: transparent;
  }
  input:checked::before {
    background: var(--woopify-primary-foreground, white);
    transform: translateX(11px);
  }
  input:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  label:hover input:not(:disabled):not(:checked) {
    background: #f7f7f7;
    border-color: #606060;
  }
  label:active input:not(:disabled) {
    border-color: #101010;
  }
  .description {
    display: flex;
    align-items: flex-start;
    gap: 2px;
    margin-inline-start: 40px;
    color: #4a4a4a;
    font-size: 12px;
    line-height: 16px;
    overflow-wrap: anywhere;
  }
  .disabled {
    color: #a6a6a6;
  }
  .disabled label {
    cursor: default;
  }
  input:disabled {
    background: #00000008;
    border-color: transparent;
  }
  input:disabled:not(:checked)::before {
    background: #00000008;
  }
  .error {
    color: #360200;
  }
  .error input:not(:checked) {
    background: #ffe7e6;
    border-color: #e2221a;
  }
  .error input:not(:checked):not(:disabled)::before {
    background: #d82019;
  }
  .error input:checked {
    background: #d82019;
  }
  .error input:checked::before,
  input:checked:disabled::before {
    background: white;
  }
  .error .description {
    color: #ce1f18;
  }
  .disabled .description {
    color: #a6a6a6;
  }
  .error-icon {
    display: inline-flex;
    flex-shrink: 0;
  }
  .error-icon :global(span) {
    color: inherit !important;
  }
  .exclusive {
    @apply sr-only;
  }
  :dir(rtl) input:checked::before {
    transform: translateX(-11px);
  }
  @media (prefers-reduced-motion: reduce) {
    input,
    input::before {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    input {
      border-color: ButtonText;
    }
    input::before {
      background: ButtonText;
    }
    input:checked {
      background: Highlight;
    }
    input:checked::before {
      background: HighlightText;
    }
  }
</style>
