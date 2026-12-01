<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import ButtonContext from './ButtonContext.svelte';
  let {
    children,
    id,
    accessibilityLabel,
    gap = 'base',
    primaryAction,
    secondaryActions,
  }: ChildrenProps & {
    accessibilityLabel?: string;
    gap?: 'base' | 'none';
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
  } = $props();
</script>

<div {id} role="group" aria-label={accessibilityLabel} data-gap={gap}>
  <ButtonContext variant="secondary"
    >{@render children?.()}{@render secondaryActions?.()}</ButtonContext
  >
  {#if gap !== 'none'}<ButtonContext variant="primary">{@render primaryAction?.()}</ButtonContext
    >{/if}
</div>

<style>
  @reference 'tailwindcss';
  div {
    @apply inline-flex flex-wrap items-center gap-2;
    max-inline-size: 100%;
    vertical-align: top;
  }
  div[data-gap='none'] {
    gap: 0;
    flex-wrap: nowrap;
  }
  div[data-gap='none'] > :global(.woopify-button) {
    border-radius: 0;
  }
  div[data-gap='none'] > :global(.woopify-button:first-child) {
    border-start-start-radius: 9999px;
    border-end-start-radius: 9999px;
  }
  div[data-gap='none'] > :global(.woopify-button:last-child) {
    border-start-end-radius: 9999px;
    border-end-end-radius: 9999px;
  }
  div[data-gap='none'] > :global(.woopify-button + .woopify-button)::before {
    content: '';
    position: absolute;
    inset-inline-start: 0;
    inset-block: 6px;
    inline-size: 1px;
    background: #00000014;
  }
</style>
