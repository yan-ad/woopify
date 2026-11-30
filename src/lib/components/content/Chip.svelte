<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    accessibilityLabel?: string;
    color?: 'base' | 'subdued' | 'strong';
    removable?: boolean;
    graphic?: Snippet;
    onremove?: () => void;
  }
  let {
    children,
    id,
    accessibilityLabel,
    color = 'base',
    removable = false,
    graphic,
    onremove,
  }: Props = $props();
</script>

<span {id} aria-label={accessibilityLabel} data-color={color}
  >{@render graphic?.()}<span class="label">{@render children?.()}</span>{#if removable}<button
      type="button"
      aria-label={accessibilityLabel ? 'Remove ' + accessibilityLabel : 'Remove tag'}
      onclick={onremove}>×</button
    >{/if}</span
>

<style>
  @reference 'tailwindcss';
  span:not(.label) {
    @apply inline-flex items-center rounded-lg;
    gap: 2px;
    padding: 1px 8px;
    background: #0000000d;
    color: #4a4a4a;
    max-inline-size: 100%;
    font-size: 0.75rem;
    line-height: 18px;
    font-weight: 500;
    letter-spacing: -0.06px;
    font-family: ShopifyInter, Inter, ui-sans-serif, system-ui, sans-serif;
    box-sizing: border-box;
  }
  span[data-color='subdued'] {
    background: #f1f1f1;
  }
  span[data-color='strong'] {
    background: #d4d4d4;
  }
  .label {
    overflow: clip;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  button {
    border: 0;
    border-radius: 4px;
    background: transparent;
    font: inherit;
    color: inherit;
    cursor: pointer;
    padding: 2px 4px;
  }
  button:hover {
    background: #ccc;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
</style>
