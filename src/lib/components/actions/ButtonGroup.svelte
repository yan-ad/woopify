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
    menuAction,
  }: ChildrenProps & {
    accessibilityLabel?: string;
    gap?: 'base' | 'none';
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
    /** A menu command button joined to the primary action. */
    menuAction?: Snippet;
  } = $props();
</script>

<div {id} role="group" aria-label={accessibilityLabel} data-gap={gap}>
  <ButtonContext variant="secondary"
    >{@render children?.()}{@render secondaryActions?.()}</ButtonContext
  >
  {#if primaryAction || menuAction}<span class="primary-group" class:split={!!menuAction}>
      <ButtonContext variant="primary"
        >{@render primaryAction?.()}{@render menuAction?.()}</ButtonContext
      >
    </span>{/if}
</div>

<style>
  @reference 'tailwindcss';
  div {
    @apply inline-flex flex-wrap items-center gap-2;
    max-inline-size: 100%;
    vertical-align: top;
  }
  .primary-group {
    display: inline-flex;
    align-items: stretch;
    max-width: 100%;
  }
  .primary-group.split {
    gap: 0;
    border-radius: 9999px;
    background: var(--woopify-primary, #101010);
    box-shadow:
      0 1px 2px #00000021,
      0 3px 6px -2px #00000021;
    position: relative;
  }
  .primary-group.split > :global(.woopify-button) {
    border-radius: 0;
    box-shadow: none;
  }
  .primary-group.split > :global(.woopify-button:first-child) {
    border-start-start-radius: 9999px;
    border-end-start-radius: 9999px;
  }
  .primary-group.split > :global(.woopify-button:last-child) {
    border-start-end-radius: 9999px;
    border-end-end-radius: 9999px;
  }
  .primary-group.split > :global(.woopify-button + .woopify-button)::before {
    content: '';
    position: absolute;
    inset-inline-start: 0;
    inset-block: 6px;
    width: 1px;
    background: currentColor;
    opacity: 0.2;
  }
  .primary-group.split::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow:
      inset 0 1px 2px #ffffff30,
      inset 0 -1px 2px #00000026;
    pointer-events: none;
  }
  .primary-group.split > :global(.woopify-button:active) {
    transform: none;
  }
  div[data-gap='none'] {
    gap: 0;
    flex-wrap: nowrap;
    align-items: stretch;
    border-radius: 9999px;
  }
  div[data-gap='none'] > :global(.woopify-button),
  div[data-gap='none'] .primary-group > :global(.woopify-button) {
    border-radius: 0;
  }
  div[data-gap='none'] > :global(.woopify-button[data-icon-only='true']),
  div[data-gap='none'] .primary-group > :global(.woopify-button[data-icon-only='true']) {
    aspect-ratio: auto;
    flex-shrink: 0;
  }
  div[data-gap='none'] .primary-group {
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }
  div[data-gap='none'] .primary-group::after {
    display: none;
  }
  div[data-gap='none'] > :global(.woopify-button:active),
  div[data-gap='none'] .primary-group > :global(.woopify-button:active) {
    transform: none;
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
  div[data-gap='none'] .primary-group:first-child > :global(.woopify-button:first-child) {
    border-start-start-radius: 9999px;
    border-end-start-radius: 9999px;
  }
  div[data-gap='none'] .primary-group:last-child > :global(.woopify-button:last-child) {
    border-start-end-radius: 9999px;
    border-end-end-radius: 9999px;
  }
  div[data-gap='none']
    .primary-group:not(:first-child)
    > :global(.woopify-button:first-child)::before {
    content: '';
    position: absolute;
    inset-inline-start: 0;
    inset-block: 6px;
    inline-size: 1px;
    background: currentColor;
    opacity: 0.2;
  }
</style>
