<script lang="ts">
  import { onMount, setContext } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import { menuTargets } from './menu-targets';
  import { menuContext } from '../layout/menu-context';
  import Popover from '../overlays/Popover.svelte';
  /** Uses ordinary buttons and native Tab navigation, deliberately not ARIA menu roles. */
  let {
    children,
    id,
    accessibilityLabel = 'More actions',
    align = 'start',
    open = $bindable(false),
  }: ChildrenProps & {
    accessibilityLabel?: string;
    align?: 'start' | 'end';
    open?: boolean;
  } = $props();
  setContext(menuContext, true);
  let items: HTMLDivElement;
  $effect(() => {
    const key = popoverId;
    menuTargets.update((targets) => ({ ...targets, [key]: open }));
    return () =>
      menuTargets.update((targets) => {
        const next = { ...targets };
        delete next[key];
        return next;
      });
  });
  onMount(() => {
    const close = (e: MouseEvent) => {
      const item = (e.target as HTMLElement).closest('button,a');
      if (item && !item.matches(':disabled, [aria-disabled="true"]')) open = false;
    };
    const element = items;
    element.addEventListener('click', close);
    return () => {
      element.removeEventListener('click', close);
    };
  });
  const uid = $props.id();
  const popoverId = $derived(id ?? `menu-${uid}`);
</script>

<Popover id={popoverId} bind:open {accessibilityLabel} {align}
  ><div class="items" bind:this={items} role="group" aria-label={accessibilityLabel}>
    {@render children?.()}
  </div></Popover
>

<style>
  @reference 'tailwindcss';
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
  .items > :global(section.menu-section + section.menu-section) {
    margin-block-start: 8px;
    padding-block-start: 8px;
    border-block-start: 1px solid #f2f2f2;
  }
  .items :global(.woopify-button) {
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
  .items :global(.woopify-button:not(:has(.icon))) {
    padding-inline: 8px;
  }
  .items :global(.menu-section > .body:has(.icon) > .woopify-button:not(:has(.icon))) {
    padding-inline-start: 32px;
  }
  .items > :global(.menu-section + .woopify-button) {
    margin-block-start: 16px;
  }
  .items > :global(.menu-section + .woopify-button)::before {
    content: '';
    position: absolute;
    inset-inline: 8px;
    inset-block-start: -9px;
    border-block-start: 1px solid #f2f2f2;
  }
  .items :global(.woopify-button:disabled),
  .items :global(.woopify-button[aria-disabled='true']) {
    color: #a6a6a6;
    background: transparent;
    box-shadow: none;
    cursor: default;
  }
  .items :global(.woopify-button .icon) {
    color: #606060;
  }
  .items :global(.woopify-button[data-tone='critical'] .icon),
  .items :global(.woopify-button:disabled .icon),
  .items :global(.woopify-button[aria-disabled='true'] .icon) {
    color: inherit;
  }
  .items :global(.woopify-button .icon svg) {
    width: 20px;
    height: 20px;
  }
  .items :global(.woopify-button .content) {
    justify-content: flex-start;
    gap: 8px;
  }
  .items :global(.woopify-button:hover:not(:disabled):not([aria-disabled='true'])) {
    background: #f7f7f7;
  }
  .items :global(.woopify-button:active:not(:disabled):not([aria-disabled='true'])) {
    background: #ebebeb;
    transform: none;
  }
</style>
