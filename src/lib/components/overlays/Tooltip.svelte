<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
  import { isAnchorVisible, observeAnchor } from './anchor-visibility';
  import type { ChildrenProps } from '../../types';
  /** Pass a focusable control as `trigger`, or connect a Button using interestFor={id}. */
  let {
    children,
    id,
    trigger,
    content,
    open = $bindable(false),
  }: ChildrenProps & { trigger?: Snippet; content?: string; open?: boolean } = $props();
  const uid = $props.id();
  const tooltipId = $derived(id ?? `tooltip-${uid}`);
  let wrapper: HTMLSpanElement;
  let panel: HTMLSpanElement;
  let source: HTMLElement | null = null;
  let x = $state(8);
  let y = $state(8);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let mounted = $state(false);
  let hovering = false;
  let focused = false;
  let native = false;
  function show(immediate = false) {
    clearTimeout(timer);
    document.dispatchEvent(new CustomEvent('woopify-tooltip-intent', { detail: panel }));
    if (immediate || open) open = true;
    else
      timer = setTimeout(() => {
        if (mounted && isAnchorVisible(source ?? wrapper)) open = true;
      }, 300);
  }
  function hide() {
    clearTimeout(timer);
    if (!hovering && !focused) open = false;
  }
  function position() {
    if (!open) return;
    const trigger = source ?? wrapper;
    if (!isAnchorVisible(trigger)) {
      clearTimeout(timer);
      hovering = false;
      focused = false;
      open = false;
      return;
    }
    const r = trigger.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    x = Math.max(8, Math.min(r.left + r.width / 2 - p.width / 2, window.innerWidth - p.width - 8));
    y = Math.max(8, r.top - p.height - 8 < 8 ? r.bottom + 8 : r.top - p.height - 8);
  }
  $effect(() => {
    if (!mounted || !open) return;
    return observeAnchor(source ?? wrapper, position);
  });
  function focusIn(e: FocusEvent) {
    source = e.target as HTMLElement;
    focused = true;
    source.setAttribute(
      'aria-describedby',
      `${source.getAttribute('aria-describedby') ?? ''} ${tooltipId}`
        .trim()
        .split(/\s+/)
        .filter((v, i, a) => a.indexOf(v) === i)
        .join(' '),
    );
    show(true);
  }
  function focusOut() {
    focused = false;
    hide();
  }
  onMount(() => {
    native = typeof panel.showPopover === 'function';
    mounted = true;
    const interest = (e: Event) => {
      const d = (e as CustomEvent).detail;
      source = d.source;
      focused = source === document.activeElement;
      if (d.open) show(focused);
      else {
        focused = false;
        hide();
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTimeout(timer);
        open = false;
      }
    };
    const otherTooltip = (event: Event) => {
      if ((event as CustomEvent).detail === panel) return;
      clearTimeout(timer);
      open = false;
    };
    document.addEventListener('woopify-tooltip-intent', otherTooltip);
    panel.addEventListener('woopify-interest', interest);
    document.addEventListener('keydown', escape);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      clearTimeout(timer);
      panel.removeEventListener('woopify-interest', interest);
      document.removeEventListener('woopify-tooltip-intent', otherTooltip);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  });
  $effect(() => {
    if (!mounted) return;
    if (open) {
      if (native && !panel.matches(':popover-open')) panel.showPopover();
      position();
      void tick().then(position);
    } else if (native && panel.matches(':popover-open')) panel.hidePopover();
  });
</script>

<span
  role="group"
  class="trigger"
  bind:this={wrapper}
  onmouseenter={() => {
    hovering = true;
    source = wrapper;
    show();
  }}
  onmouseleave={() => {
    hovering = false;
    hide();
  }}
  onfocusin={focusIn}
  onfocusout={focusOut}>{@render trigger?.()}</span
>
<span
  class="tooltip"
  id={tooltipId}
  bind:this={panel}
  role="tooltip"
  popover="manual"
  data-open={open}
  style:left={`${x}px`}
  style:top={`${y}px`}
  >{#if content}{content}{:else}{@render children?.()}{/if}</span
>

<style>
  @reference 'tailwindcss';
  .trigger {
    @apply inline-flex;
  }
  .tooltip {
    @apply fixed px-2 py-1 text-[13px] leading-5;
    pointer-events: none;
    user-select: none;
    -webkit-user-select: none;
    box-sizing: border-box;
    border-radius: 10px;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-weight: 400;
    letter-spacing: -0.13px;
    max-width: min(260px, calc(100vw - 16px));
    margin: 0;
    border: 0;
    background: #1a1a1a;
    color: #f2f2f2;
    box-shadow:
      0 2px 4px rgb(0 0 0 / 12%),
      0 8px 16px rgb(0 0 0 / 20%);
    z-index: 1100;
  }
  .tooltip[data-open='true'] {
    display: block;
  }
  .tooltip[data-open='false'] {
    display: none;
  }
  .tooltip {
    opacity: 0;
    translate: 0 4px;
    transition:
      opacity 140ms ease-out,
      translate 140ms ease-out,
      display 140ms,
      overlay 140ms;
    transition-behavior: allow-discrete;
  }
  .tooltip[data-open='true'] {
    opacity: 1;
    translate: 0;
  }
  @starting-style {
    .tooltip[data-open='true'] {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @media (forced-colors: active) {
    .tooltip {
      background: Canvas;
      color: CanvasText;
      border: 1px solid CanvasText;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tooltip,
    .tooltip[data-open='true'] {
      translate: none;
      transition-duration: 80ms;
    }
    @starting-style {
      .tooltip[data-open='true'] {
        translate: none;
      }
    }
  }
</style>
