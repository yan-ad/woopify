<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { isAnchorVisible, observeAnchor } from './anchor-visibility';
  import type { ChildrenProps } from '../../types';
  let {
    children,
    id,
    open = $bindable(false),
    anchor,
    align = 'start',
    accessibilityLabel,
    inlineSize = 'auto',
    blockSize = 'auto',
    maxInlineSize = 'none',
    maxBlockSize = 'none',
    minInlineSize = '0',
    minBlockSize = '0',
    onshow,
    onhide,
    onaftershow,
    onafterhide,
    onaftertoggle,
  }: ChildrenProps & {
    open?: boolean;
    anchor?: string;
    align?: 'start' | 'end';
    accessibilityLabel?: string;
    inlineSize?: string;
    blockSize?: string;
    maxInlineSize?: string;
    maxBlockSize?: string;
    minInlineSize?: string;
    minBlockSize?: string;
    onshow?: () => void;
    onhide?: () => void;
    onaftershow?: () => void;
    onafterhide?: () => void;
    onaftertoggle?: () => void;
  } = $props();
  let panel: HTMLDivElement;
  let source: HTMLElement | null = null;
  let mounted = $state(false);
  let native = false;
  let fallbackWasOpen = false;
  let left = $state(8);
  let top = $state(8);
  let fallbackVisible = $state(false);
  export function showOverlay() {
    open = true;
  }
  export function hideOverlay() {
    open = false;
  }
  export function toggleOverlay() {
    open = !open;
  }
  function position() {
    if (!panel || !open) return;
    const trigger = anchor ? document.getElementById(anchor) : source;
    if (!trigger || !isAnchorVisible(trigger)) {
      hideOverlay();
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    left = Math.max(
      8,
      Math.min(
        align === 'end' ? rect.right - box.width : rect.left,
        window.innerWidth - box.width - 8,
      ),
    );
    const below = rect.bottom + 6;
    top = Math.max(
      8,
      Math.min(
        below + box.height > window.innerHeight - 8 ? rect.top - box.height - 6 : below,
        window.innerHeight - box.height - 8,
      ),
    );
  }
  $effect(() => {
    if (!mounted || !open) return;
    const trigger = anchor ? document.getElementById(anchor) : source;
    if (trigger) return observeAnchor(trigger, position);
  });
  function toggled(event: Event) {
    const visible = (event as ToggleEvent).newState === 'open';
    open = visible;
    if (visible) {
      position();
      onshow?.();
      onaftershow?.();
    } else {
      onhide?.();
      onafterhide?.();
    }
    onaftertoggle?.();
  }
  onMount(() => {
    native = typeof panel.showPopover === 'function';
    mounted = true;
    const command = (e: Event) => {
      const d = (e as CustomEvent).detail;
      source = d.source ?? source;
      if (d.command === '--hide') hideOverlay();
      else if (d.command === '--toggle') toggleOverlay();
      else showOverlay();
    };
    const outside = (e: PointerEvent) => {
      if (
        !native &&
        open &&
        !panel.contains(e.target as Node) &&
        !source?.contains(e.target as Node)
      )
        hideOverlay();
    };
    const escape = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') {
        hideOverlay();
        source?.focus();
      }
    };
    panel.addEventListener('woopify-command', command);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(position);
    observer?.observe(panel);
    return () => {
      panel.removeEventListener('woopify-command', command);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      observer?.disconnect();
    };
  });
  $effect(() => {
    if (!mounted) return;
    if (native) {
      if (open && !panel.matches(':popover-open')) {
        source ??= document.activeElement as HTMLElement;
        panel.showPopover({ source: source ?? undefined });
        position();
        void tick().then(position);
      } else if (!open && panel.matches(':popover-open')) panel.hidePopover();
    } else {
      fallbackVisible = open;
      if (open !== fallbackWasOpen) {
        fallbackWasOpen = open;
        if (open) {
          source ??= document.activeElement as HTMLElement;
          void tick().then(position);
          onshow?.();
          onaftershow?.();
        } else {
          onhide?.();
          onafterhide?.();
        }
        onaftertoggle?.();
      }
    }
  });
</script>

<div
  {id}
  bind:this={panel}
  popover="auto"
  role="group"
  aria-label={accessibilityLabel}
  ontoggle={toggled}
  data-fallback={fallbackVisible}
  style:left={`${left}px`}
  style:top={`${top}px`}
  style:inline-size={inlineSize}
  style:block-size={blockSize}
  style:max-inline-size={maxInlineSize === 'none' ? 'calc(100vw - 32px)' : maxInlineSize}
  style:max-block-size={maxBlockSize === 'none' ? 'calc(100dvh - 16px)' : maxBlockSize}
  style:min-inline-size={minInlineSize}
  style:min-block-size={minBlockSize}
>
  {@render children?.()}
</div>

<style>
  @reference 'tailwindcss';
  div {
    @apply fixed overflow-auto rounded-2xl p-0 text-[13px] leading-5;
    box-sizing: border-box;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-weight: 400;
    letter-spacing: -0.13px;
    margin: 0;
    inset: auto;
    border: 0;
    background: #fff;
    color: #101010;
    box-shadow:
      0 2px 2px -1px rgb(0 0 0 / 6%),
      0 3px 4px -2px rgb(0 0 0 / 6%),
      0 6px 8px -3px rgb(0 0 0 / 6%),
      0 12px 16px -4px rgb(0 0 0 / 6%),
      0 0 0 1px rgb(0 0 0 / 8%);
    z-index: 1000;
    display: none;
  }
  div:popover-open {
    display: block;
  }
  div[data-fallback='true'] {
    display: block;
  }
  div {
    opacity: 0;
    translate: 0 4px;
    transition:
      opacity 160ms ease-out,
      translate 160ms ease-out,
      display 160ms,
      overlay 160ms;
    transition-behavior: allow-discrete;
  }
  div:popover-open,
  div[data-fallback='true'] {
    opacity: 1;
    translate: 0;
  }
  @starting-style {
    div:popover-open,
    div[data-fallback='true'] {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    div,
    div:popover-open,
    div[data-fallback='true'] {
      translate: none;
      transition-duration: 80ms;
    }
    @starting-style {
      div:popover-open,
      div[data-fallback='true'] {
        translate: none;
      }
    }
  }
</style>
