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

<div class="wrapper" class:disabled class:woopify-error={!!error}>
  <label for={id}>
    <input
      class="woopify-switch"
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
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: 13px;
    font-weight: 400;
    line-height: 20px;
  }
  :dir(rtl) input.woopify-switch[type='checkbox']:not(:checked)::before {
    transform: translateX(0);
  }
  input.woopify-switch[type='checkbox']:not(:checked)::before {
    transform: translateX(0);
  }
  label {
    display: flex;
    align-items: center;
    justify-self: start;
    gap: 8px;
    padding-block: 4px;
    cursor: pointer;
  }
  input.woopify-switch[type='checkbox'] {
    color: inherit;
    min-width: 0;
    min-height: 0;
    max-width: none;
    box-shadow: none;
    vertical-align: middle;
    appearance: none;
    -webkit-appearance: none;
    display: flex;
    align-items: center;
    flex: 0 0 32px;
    box-sizing: border-box;
    inline-size: 32px;
    block-size: 16px;
    margin: 0;
    position: relative;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 9999px;
    background: #dedede;
    cursor: inherit;
    transition:
      background-color 150ms ease,
      border-color 150ms ease;
  }
  input.woopify-switch[type='checkbox']::before {
    content: '';
    position: absolute;
    inset-inline-start: 1px;
    top: 1px;
    width: 16px;
    height: 12px;
    margin: 0;
    float: none;
    border: 0;
    box-shadow: none;
    display: block;
    flex-shrink: 0;
    inline-size: 16px;
    block-size: 12px;
    border-radius: 9999px;
    background: #fff;
    box-shadow: 0 1px 3px #0000001a;
    transform: translateX(0);
    transition:
      transform 150ms ease,
      background-color 150ms ease;
  }
  input.woopify-switch[type='checkbox']:checked {
    background: var(--woopify-primary, #101010);
    border-color: transparent;
  }
  input.woopify-switch[type='checkbox']:checked::before {
    background: var(--woopify-primary-foreground, white);
    transform: translateX(12px);
  }
  input.woopify-switch[type='checkbox']:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  label:hover input.woopify-switch[type='checkbox']:not(:disabled):not(:checked) {
    background: #d4d4d4;
    border-color: transparent;
  }
  label:active input.woopify-switch[type='checkbox']:not(:disabled) {
    border-color: transparent;
  }
  input.woopify-switch[type='checkbox']::after {
    content: none;
    display: none;
  }
  input.woopify-switch[type='checkbox']:focus {
    box-shadow: none;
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
  input.woopify-switch[type='checkbox']:disabled {
    background: #00000008;
    border-color: transparent;
  }
  input.woopify-switch[type='checkbox']:disabled:not(:checked)::before {
    background: #ffffffb3;
  }
  .woopify-error {
    color: #360200;
  }
  .woopify-error input.woopify-switch[type='checkbox']:not(:checked) {
    background: #ffe7e6;
    border-color: #e2221a;
  }
  .woopify-error input.woopify-switch[type='checkbox']:not(:checked):not(:disabled)::before {
    background: #d82019;
  }
  .woopify-error input.woopify-switch[type='checkbox']:checked {
    background: #d82019;
  }
  .woopify-error input.woopify-switch[type='checkbox']:checked::before,
  input.woopify-switch[type='checkbox']:checked:disabled::before {
    background: white;
  }
  .woopify-error .description {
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
  :dir(rtl) input.woopify-switch[type='checkbox']:checked::before {
    transform: translateX(-12px);
  }
  @media (prefers-reduced-motion: reduce) {
    input.woopify-switch[type='checkbox'],
    input.woopify-switch[type='checkbox']::before {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    input.woopify-switch[type='checkbox'] {
      border-color: ButtonText;
    }
    input.woopify-switch[type='checkbox']::before {
      background: ButtonText;
    }
    input.woopify-switch[type='checkbox']:checked {
      background: Highlight;
    }
    input.woopify-switch[type='checkbox']:checked::before {
      background: HighlightText;
    }
  }
</style>
