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

  const isSwitch = $derived(role === 'switch');
  /* Polaris shows one line under the control: the error replaces details. */
  const message = $derived(error || details);
  const describedBy = $derived(message ? `${id}-details` : undefined);
</script>

<div class="root" class:switch={isSwitch}>
  <label
    for={id}
    class:disabled
    class:with-text={labelAccessibilityVisibility !== 'exclusive' && !!label}
  >
    <span class="control">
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
        class:checked
        class:indeterminate
        class:disabled
        bind:checked
        bind:indeterminate
        aria-label={accessibilityLabel}
        aria-describedby={describedBy}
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
      {#if !isSwitch}
        <span class="box" class:error={!!error} aria-hidden="true">
          {#if indeterminate}
            <svg class="icon-minus" viewBox="0 0 12 12"
              ><path
                fill-rule="evenodd"
                d="M2 6c0-.345.28-.625.625-.625h6.748a.625.625 0 1 1 0 1.25h-6.748a.625.625 0 0 1-.625-.625"
              /></svg
            >
          {:else}
            <svg class="icon-checked" fill="none" viewBox="0 0 16 16"
              ><path
                class:path-checked={checked}
                d="M2.625 6.5L4.31197 8.74929C4.40826 8.87769 4.59887 8.88338 4.70266 8.76097L9.375 3.25"
              /></svg
            >
          {/if}
        </span>
      {/if}
    </span>
    <span class="label-text" class:exclusive={labelAccessibilityVisibility === 'exclusive'}
      >{#if typeof label === 'string'}{label}{:else if label}{@render label()}{/if}</span
    >
  </label>

  {#if message}
    <div
      id={`${id}-details`}
      class="field-details"
      class:is-error={!!error}
      class:is-disabled={disabled}
    >
      {#if error}
        <span class="field-details-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16"
            ><circle cx="8" cy="7.999" r="6.25" /><path d="M8 8.246v-3.496" /><circle
              cx="8"
              cy="11"
              r="1"
              fill="currentColor"
              stroke="none"
            /></svg
          >
        </span>
        {#if typeof error === 'string'}{error}{:else}{@render error()}{/if}
      {:else if typeof details === 'string'}{details}{:else if details}{@render details()}{/if}
    </div>
  {/if}
</div>

<style>
  @reference 'tailwindcss';

  /* Values measured from Polaris `s-checkbox` (polaris-2.0.js, App Home admin). */
  .root {
    display: block;
    line-height: 0;
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
    font-size: 13px;
    letter-spacing: -0.13px;
    font-weight: 400;
    color: #101010;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .root *,
  .root *::before,
  .root *::after {
    box-sizing: border-box;
  }

  label {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    max-inline-size: fit-content;
    -webkit-tap-highlight-color: transparent;
  }
  label:not(.disabled) {
    cursor: pointer;
  }
  label.with-text {
    align-items: flex-start;
    padding-block: 4px;
    line-height: 20px;
  }

  .control {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
  }
  .with-text .control {
    min-block-size: 20px;
  }

  .label-text {
    line-height: 20px;
  }
  .disabled .label-text {
    color: #a6a6a6;
  }
  .exclusive {
    @apply sr-only;
  }

  /* ---------- checkbox ---------- */
  input:not([role='switch']) {
    position: absolute;
    inline-size: 14px;
    block-size: 14px;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }

  .box {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    inline-size: 14px;
    block-size: 14px;
    margin: 1px;
    pointer-events: none;
    border-radius: 4px;
    background-color: #fff;
    box-shadow:
      0 2px 3px -1px rgba(0, 0, 0, 0.04),
      0 3px 4px -1.5px rgba(0, 0, 0, 0.04),
      0 0 0 1px rgba(0, 0, 0, 0.2);
    transition:
      background-color 100ms cubic-bezier(0.19, 0.91, 0.38, 1),
      box-shadow 100ms cubic-bezier(0.19, 0.91, 0.38, 1);
  }

  /* hover (only over the control itself, like Polaris) */
  input:not(.checked, .indeterminate, .disabled):hover + .box {
    background-color: #f7f7f7;
  }

  /* error, unchecked */
  input:not(.checked, .indeterminate, .disabled) + .box.error {
    box-shadow:
      0 0 0 1px #eb0014,
      0 4px 5px -2px rgba(0, 0, 0, 0.04),
      0 3px 4px -1.5px rgba(0, 0, 0, 0.04),
      0 2px 3px -1px rgba(0, 0, 0, 0.04),
      inset 0 0 8px 1px rgba(216, 59, 78, 0.05);
  }

  /* checked / indeterminate: grows to 16px */
  :is(.checked, .indeterminate):not(.disabled) + .box {
    inline-size: 16px;
    block-size: 16px;
    margin: 0;
    border-radius: 5px;
    background-color: var(--woopify-primary, #101010);
    box-shadow:
      0 1px 1px -0.5px rgba(0, 0, 0, 0.13),
      inset 0 0 0 0.5px rgba(0, 0, 0, 0.4),
      inset 0 1.5px 2px -1px rgba(255, 255, 255, 0.42);
  }
  :is(.checked, .indeterminate):not(.disabled) + .box.error {
    background-color: #e30000;
    box-shadow:
      0 1px 1px -0.5px rgba(0, 0, 0, 0.13),
      inset 0 0 0 0.5px rgba(0, 0, 0, 0.1),
      inset 0 1.5px 2px -1px rgba(255, 255, 255, 0.42);
  }

  /* disabled (any state) */
  .disabled + .box {
    background-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    transition: none;
  }

  /* keyboard focus */
  input:focus-visible + .box {
    outline: 2px solid #447fff;
    outline-offset: 2px;
  }
  input:is(.checked, .indeterminate):focus-visible + .box {
    outline-offset: 1px;
  }

  /* icons */
  .icon-checked,
  .icon-minus {
    flex: none;
    filter: drop-shadow(rgba(0, 0, 0, 0.12) 0 2px 2px) drop-shadow(rgba(0, 0, 0, 0.12) 0 1px 1px)
      drop-shadow(rgba(0, 0, 0, 0.06) 0 0 0);
  }
  .disabled + .box :is(.icon-checked, .icon-minus) {
    filter: none;
  }
  .icon-checked {
    inline-size: 14px;
    block-size: 14px;
  }
  .icon-checked path {
    opacity: 0;
    stroke: var(--woopify-primary-foreground, #fff);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: translate(2px, 2px);
  }
  /* the tick draws itself in when checked */
  .icon-checked .path-checked {
    stroke-dasharray: 11;
    stroke-dashoffset: 0;
    animation: draw-check 150ms linear 1 normal forwards;
  }
  @keyframes draw-check {
    0% {
      stroke-dashoffset: 11;
      opacity: 0;
    }
    100% {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }
  .icon-minus {
    inline-size: 12px;
    block-size: 12px;
    fill: var(--woopify-primary-foreground, #fff);
  }

  /* ---------- details / error ---------- */
  .field-details {
    display: flex;
    align-items: flex-start;
    gap: 2px;
    padding-inline-start: 24px;
    font-size: 12px;
    line-height: 16px;
    letter-spacing: -0.06px;
    color: #4a4a4a;
  }
  .field-details.is-error {
    color: #d80000;
  }
  .field-details.is-disabled {
    color: #a6a6a6;
  }
  .field-details :global(a) {
    color: currentColor;
    text-decoration: underline;
  }
  .field-details-icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 16px;
  }
  .field-details-icon svg {
    inline-size: 12px;
    block-size: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  /* Touch devices on small screens: Polaris enlarges the control */
  @media not ((min-width: 48rem) or (pointer: fine)) {
    label.with-text {
      padding-block: 12px;
    }
    input:not([role='switch']),
    .box,
    .icon-checked {
      inline-size: 20px;
      block-size: 20px;
    }
    .box {
      margin: 0;
    }
    :is(.checked, .indeterminate):not(.disabled) + .box {
      inline-size: 20px;
      block-size: 20px;
    }
    .field-details {
      padding-inline-start: 28px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .box {
      transition: none;
    }
    .icon-checked .path-checked {
      animation-duration: 0ms;
    }
  }

  @media (forced-colors: active) {
    .box {
      border: 2px solid transparent;
    }
    .icon-checked path {
      stroke: canvastext;
    }
    .icon-checked,
    .icon-minus {
      filter: none;
    }
  }

  /* ---------- switch (unchanged from your version) ---------- */
  input[role='switch'] {
    @apply appearance-none w-9 h-5 rounded-full bg-zinc-400 relative transition-colors cursor-pointer m-0;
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
  input[role='switch']:focus-visible {
    outline: 2px solid #447fff;
    outline-offset: 2px;
  }
  input[role='switch']:disabled {
    @apply opacity-50 cursor-not-allowed;
  }
  .switch .field-details {
    padding-inline-start: 44px;
  }
  .box.error :is(.icon-checked path, .icon-minus),
  .disabled + .box :is(.icon-checked path, .icon-minus) {
    stroke: #fff;
  }
  .box.error .icon-minus,
  .disabled + .box .icon-minus {
    fill: #fff;
  }
</style>
