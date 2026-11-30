<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { BaseProps } from './props';
  let {
    id,
    label,
    labelAccessibilityVisibility = 'visible',
    details,
    error,
    children,
    group = false,
  }: BaseProps & { children: Snippet; group?: boolean } = $props();
</script>

<div class="field">
  {#if label}<svelte:element
      this={group ? 'span' : 'label'}
      id={`${id}-label`}
      for={group ? undefined : id}
      class="label"
      class:exclusive={labelAccessibilityVisibility === 'exclusive'}
      >{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}</svelte:element
    >{/if}
  {@render children()}
  {#if details}<div id={`${id}-details`} class="details">
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>{/if}
  {#if error}<div id={`${id}-error`} class="error">
      {#if typeof error === 'string'}{error}{:else}{@render error()}{/if}
    </div>{/if}
</div>

<style>
  @reference 'tailwindcss';
  .field {
    @apply grid gap-1.5;
    color: #101010;
    font-family: ShopifyInter, Inter, ui-sans-serif, system-ui, sans-serif;
    font-size: 13px;
    line-height: 20px;
  }
  .label {
    @apply font-medium;
  }
  .details {
    @apply text-xs text-zinc-600;
  }
  .error {
    @apply text-xs text-red-700;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
