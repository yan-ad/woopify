<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import Button from './Button.svelte';
  import Popover from '../overlays/Popover.svelte';
  import Icon from '../content/Icon.svelte';
  /** Uses ordinary buttons and native Tab navigation, deliberately not ARIA menu roles. */
  let {
    children,
    id,
    accessibilityLabel = 'More actions',
    label,
    trigger,
    open = $bindable(false),
  }: ChildrenProps & {
    accessibilityLabel?: string;
    label?: string;
    trigger?: Snippet;
    open?: boolean;
  } = $props();
  let items: HTMLDivElement;
  onMount(() => {
    const close = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button,a')) open = false;
    };
    const element = items;
    element.addEventListener('click', close);
    return () => element.removeEventListener('click', close);
  });
  const uid = $props.id();
  const popoverId = $derived(id ?? `menu-${uid}`);
</script>

<span class="trigger"
  >{#if trigger}{@render trigger()}{:else}<Button
      {accessibilityLabel}
      commandFor={popoverId}
      command="--toggle">{label ?? accessibilityLabel}<Icon type="chevron-down" /></Button
    >{/if}</span
>
<Popover id={popoverId} bind:open {accessibilityLabel}
  ><div class="items" bind:this={items} role="group" aria-label={accessibilityLabel}>
    {@render children?.()}
  </div></Popover
>

<style>
  @reference 'tailwindcss';
  .trigger {
    display: inline-flex;
    inline-size: max-content;
  }
  .trigger > :global(.button) {
    white-space: nowrap;
    padding: 4px 6px 4px 12px;
  }
  .items {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
    padding: 4px;
    inline-size: max-content;
    max-inline-size: 100%;
    box-sizing: border-box;
  }
  .items > :global(.button) {
    display: flex;
    justify-content: flex-start;
    min-block-size: 32px;
    padding: 4px 8px 4px 4px;
    border-radius: 12px;
    background: transparent;
    box-shadow: none;
    font-size: 13px;
    line-height: 20px;
    font-weight: 400;
    letter-spacing: -0.13px;
    white-space: nowrap;
  }
  .items > :global(.button .content) {
    justify-content: flex-start;
    gap: 8px;
  }
  .items > :global(.button:hover:not(:disabled):not([aria-disabled='true'])) {
    background: #f7f7f7;
  }
  .items > :global(.button:active:not(:disabled):not([aria-disabled='true'])) {
    background: #ebebeb;
    transform: none;
  }
</style>
