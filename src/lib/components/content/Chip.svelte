<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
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

<span
  class="chip"
  class:has-graphic={!!graphic}
  class:removable
  {id}
  aria-label={accessibilityLabel}
  data-color={color}
  >{#if graphic}<span class="graphic">{@render graphic()}</span>{/if}<span class="label"
    >{@render children?.()}</span
  >{#if removable}<button
      type="button"
      aria-label={accessibilityLabel ? 'Remove ' + accessibilityLabel : 'Remove tag'}
      onclick={onremove}><Icon type="x" size="small" /></button
    >{/if}</span
>

<style>
  @reference 'tailwindcss';
  .chip {
    @apply inline-flex items-center rounded-lg;
    gap: 2px;
    padding: 1px 8px;
    block-size: 20px;
    flex: 0 1 auto;
    background: #0000000d;
    color: #4a4a4a;
    max-inline-size: 100%;
    min-inline-size: 0;
    font-size: 0.75rem;
    line-height: 18px;
    font-weight: 500;
    letter-spacing: -0.06px;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    box-sizing: border-box;
  }
  .chip[data-color='subdued'] {
    background: transparent;
    box-shadow: inset 0 0 0 1px #dedede;
    font-weight: 400;
  }
  span[data-color='strong'] {
    background: #d4d4d4;
  }
  .has-graphic {
    padding-inline-start: 4px;
    gap: 4px;
  }
  .graphic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 16px;
    height: 16px;
  }
  .graphic :global(svg) {
    width: 16px;
    height: 16px;
  }
  .graphic :global(> span) {
    color: inherit !important;
  }
  .label {
    display: block;
    flex: 1 1 auto;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .removable {
    padding-inline-end: 4px;
    gap: 4px;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    inline-size: 16px;
    block-size: 16px;
    box-sizing: border-box;
    border: 0;
    border-radius: 4px;
    background: transparent;
    font: inherit;
    color: inherit;
    cursor: pointer;
    padding: 0;
  }
  button :global(> span) {
    color: inherit !important;
  }
  button :global(svg) {
    inline-size: 12px;
    block-size: 12px;
  }
  button:hover {
    background: #ccc;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: -2px;
  }
</style>
