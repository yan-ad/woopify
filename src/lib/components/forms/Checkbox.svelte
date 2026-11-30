<script lang="ts">
  import type { BaseProps } from './props';
  import { resetControl } from './props';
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
    defaultIndeterminate = false,
    indeterminate = $bindable(defaultIndeterminate),
    onchange,
    oninput,
    onblur,
    role,
  }: BaseProps & {
    value?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    indeterminate?: boolean;
    defaultIndeterminate?: boolean;
    role?: 'switch';
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
    onblur?: (e: FocusEvent) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = checked,
    initialIndeterminate = indeterminate;
  const described = $derived(
    [details ? `${id}-details` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') ||
      undefined,
  );
</script>

<div class="wrapper">
  <label for={id} class:disabled>
    <input
      use:resetControl={() => {
        checked = initial;
        indeterminate = initialIndeterminate;
      }}
      {id}
      type="checkbox"
      {role}
      {name}
      {value}
      {disabled}
      {required}
      bind:checked
      bind:indeterminate
      aria-label={accessibilityLabel}
      aria-describedby={described}
      aria-invalid={error ? 'true' : undefined}
      aria-readonly={readOnly || undefined}
      onclick={(e) => {
        if (readOnly) e.preventDefault();
      }}
      oninput={(e) => {
        indeterminate = false;
        oninput?.(e);
      }}
      {onchange}
      {onblur}
    />
    <span class:exclusive={labelAccessibilityVisibility === 'exclusive'}
      >{#if typeof label === 'string'}{label}{:else if label}{@render label()}{/if}</span
    >
  </label>
  {#if details}<div id={`${id}-details`} class="details">
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>{/if}
  {#if error}<div id={`${id}-error`} class="error">
      {#if typeof error === 'string'}{error}{:else}{@render error()}{/if}
    </div>{/if}
</div>

<style>
  @reference 'tailwindcss';
  .wrapper {
    @apply grid gap-1.5;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    color: #101010;
  }
  label {
    @apply inline-flex items-center gap-2 cursor-pointer;
    padding-block: 4px;
  }
  input {
    @apply size-4 accent-zinc-900 cursor-pointer;
  }
  input:not([role='switch']) {
    appearance: none;
    flex: 0 0 14px;
    width: 14px;
    height: 14px;
    margin: 0 1px;
    border: 0;
    border-radius: 4px;
    background: #fff;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #0003;
    position: relative;
  }
  input:not([role='switch']):checked,
  input:not([role='switch']):indeterminate {
    background: #101010;
  }
  input:not([role='switch']):checked::after {
    content: '';
    position: absolute;
    left: 4px;
    top: 2px;
    width: 4px;
    height: 7px;
    border: solid white;
    border-width: 0 1.5px 1.5px 0;
    transform: rotate(45deg);
  }
  input:not([role='switch']):indeterminate::after {
    content: '';
    position: absolute;
    inset: 6px 3px;
    background: white;
    transform: none;
    width: auto;
    height: auto;
    border: 0;
  }
  input:focus-visible {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  input[role='switch'] {
    @apply appearance-none w-9 h-5 rounded-full bg-zinc-400 relative transition-colors;
  }
  input[role='switch']::before {
    content: '';
    @apply absolute rounded-full size-4 bg-white top-0.5 left-0.5 shadow transition-transform;
  }
  input[role='switch']:checked {
    @apply bg-zinc-900;
  }
  input[role='switch']:checked::before {
    @apply translate-x-4;
  }
  .details {
    @apply ml-6 text-xs text-zinc-600;
  }
  .error {
    @apply ml-6 text-xs text-red-700;
  }
  .disabled {
    @apply opacity-50 cursor-not-allowed;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
