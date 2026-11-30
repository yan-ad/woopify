<!--
  FieldShell — label + control + details/error, spaced like Polaris form fields.
  Shared by every field. Put a <FieldControl> (or a choice list, etc.) inside.
-->
<script module lang="ts">
  /** Use for `aria-describedby` on the control: Polaris shows the error instead of details. */
  export function describedById(id: string, details?: unknown, error?: unknown) {
    return error ? `${id}-error` : details ? `${id}-details` : undefined;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { BaseProps } from './props';
  let {
    id,
    label,
    labelAccessibilityVisibility = 'visible',
    details,
    error,
    required = false,
    disabled = false,
    children,
    group = false,
  }: BaseProps & { children: Snippet; group?: boolean } = $props();
</script>

<div class="field" class:disabled>
  {#if label}<svelte:element
      this={group ? 'span' : 'label'}
      id={`${id}-label`}
      for={group ? undefined : id}
      class="label"
      class:exclusive={labelAccessibilityVisibility === 'exclusive'}
      >{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}{#if required}<span
          class="required"
          aria-hidden="true"
        >
          *</span
        >{/if}</svelte:element
    >{/if}

  {@render children()}

  {#if error}
    {#if details}<span id={`${id}-details`} class="exclusive"
        >{#if typeof details === 'string'}{details}{:else}{@render details()}{/if}</span
      >{/if}
    <div class="details is-error error" aria-live="polite">
      <span class="details-icon" aria-hidden="true">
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
      <span id={`${id}-error`}
        >{#if typeof error === 'string'}{error}{:else}{@render error()}{/if}</span
      >
    </div>
  {:else if details}
    <div id={`${id}-details`} class="details">
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>
  {/if}
</div>

<style>
  .required {
    color: #360200;
  }
  @reference 'tailwindcss';

  /* Values measured from Polaris `s-text-field` (polaris-2.0.js, App Home admin). */
  .field {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-inline-size: 0;
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    font-weight: 400;
    color: #101010;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .label {
    display: block;
    font-size: 13px;
    line-height: 20px;
    font-weight: 500;
    color: #101010;
  }
  .exclusive {
    @apply sr-only;
  }
  .details {
    display: flex;
    align-items: flex-start;
    gap: 2px;
    font-size: 12px;
    line-height: 18px;
    letter-spacing: -0.06px;
    color: #4a4a4a;
  }
  .details.is-error {
    color: #d80000;
  }
  .details :global(a) {
    color: currentColor;
    text-decoration: underline;
  }
  .details-icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 18px;
  }
  .details-icon svg {
    inline-size: 12px;
    block-size: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  .field.disabled .label,
  .field.disabled .details {
    color: #a6a6a6;
  }
</style>
