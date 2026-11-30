<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import Link from './Link.svelte';
  let {
    children,
    id,
    accessibilityLabel,
    disabled = false,
    hidden = $bindable(false),
    removable = false,
    color = 'base',
    href,
    commandFor,
    command = '--auto',
    interestFor,
    graphic,
    onclick,
    onremove,
    onafterhide,
  }: ChildrenProps & {
    accessibilityLabel?: string;
    disabled?: boolean;
    hidden?: boolean;
    removable?: boolean;
    color?: 'base' | 'strong';
    href?: string;
    commandFor?: string;
    command?: import('./commands').Command;
    interestFor?: string;
    graphic?: Snippet;
    onclick?: (e: MouseEvent) => void;
    onremove?: (e: Event) => void;
    onafterhide?: () => void;
  } = $props();
  function remove() {
    const event = new Event('remove', { cancelable: true });
    onremove?.(event);
    if (!event.defaultPrevented) {
      hidden = true;
      onafterhide?.();
    }
  }
</script>

{#if !hidden}<span {id} data-color={color} aria-disabled={disabled}
    >{@render graphic?.()}{#if disabled}<span>{@render children?.()}</span>{:else}<Link
        {accessibilityLabel}
        {href}
        {commandFor}
        {command}
        {interestFor}
        {onclick}
        tone="neutral">{@render children?.()}</Link
      >{/if}{#if removable}<button
        type="button"
        {disabled}
        aria-label={accessibilityLabel ? `Remove ${accessibilityLabel}` : 'Remove filter'}
        onclick={remove}>×</button
      >{/if}</span
  >{/if}

<style>
  @reference 'tailwindcss';
  span {
    @apply inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] font-medium;
    background: #eee;
    color: #303030;
  }
  span[data-color='strong'] {
    background: #ddd;
  }
  span span {
    padding: 0;
  }
  button {
    @apply cursor-pointer rounded px-1;
    line-height: 1;
    background: transparent;
    border: 0;
    font-size: 18px;
    color: #616161;
  }
  button:hover {
    background: #d4d4d4;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
  }
</style>
