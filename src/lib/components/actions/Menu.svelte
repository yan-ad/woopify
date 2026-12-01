<script lang="ts">
  import { onMount, setContext, tick } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import { sendCommand } from './commands';
  import { menuTargets } from './menu-targets';
  import { menuContext } from '../layout/menu-context';
  import Popover from '../overlays/Popover.svelte';
  /** Ordinary buttons/links retain native Tab and activation, with optional arrow navigation. */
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
    let source: HTMLElement | undefined;
    const enabledItems = () =>
      Array.from(items.querySelectorAll<HTMLElement>('button, a[href]')).filter(
        (item) =>
          !item.matches(':disabled, [aria-disabled="true"], [hidden], [tabindex="-1"]') &&
          !item.closest('[hidden], [inert]') &&
          getComputedStyle(item).display !== 'none',
      );
    const keydown = async (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.isComposing
      )
        return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const trigger = target.closest<HTMLElement>('[data-command-for]');
      if (
        trigger?.dataset.commandFor === popoverId &&
        ['ArrowDown', 'ArrowUp'].includes(event.key)
      ) {
        if (trigger.matches(':disabled, [aria-disabled="true"]')) return;
        event.preventDefault();
        source = trigger;
        sendCommand(popoverId, '--show', trigger);
        await tick();
        await tick();
        const list = enabledItems();
        (event.key === 'ArrowDown' ? list[0] : list.at(-1))?.focus();
        return;
      }
      if (
        !open ||
        !items.contains(target) ||
        target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return;
      const list = enabledItems(),
        index = list.indexOf(target.closest<HTMLElement>('button, a[href]')!);
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? list.length - 1
              : index < 0
                ? event.key === 'ArrowDown'
                  ? 0
                  : list.length - 1
                : (index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        list[next]?.focus();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        open = false;
        source?.focus();
      }
    };
    const rememberSource = (event: Event) => {
      source = (event as CustomEvent).detail.source ?? source;
    };
    const panel = items.closest('[popover]');
    panel?.addEventListener('woopify-command', rememberSource);
    document.addEventListener('keydown', keydown);
    const element = items;
    element.addEventListener('click', close);
    return () => {
      element.removeEventListener('click', close);
      document.removeEventListener('keydown', keydown);
      panel?.removeEventListener('woopify-command', rememberSource);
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
