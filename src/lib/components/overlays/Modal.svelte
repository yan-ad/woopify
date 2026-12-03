<script lang="ts">
  import { onMount, tick, setContext, type Snippet } from 'svelte';
  import { surfaceContext } from '../layout/surface-context';
  import Icon from '../content/Icon.svelte';
  import type { ChildrenProps } from '../../types';
  let {
    children,
    id,
    heading,
    accessibilityLabel,
    open = $bindable(false),
    padding = 'base',
    size = 'base',
    primaryAction,
    secondaryActions,
    onclose,
    onshow,
    onhide,
    onaftershow,
    onafterhide,
  }: ChildrenProps & {
    heading?: string;
    accessibilityLabel?: string;
    open?: boolean;
    padding?: 'base' | 'none';
    size?: 'small-100' | 'small' | 'base' | 'large' | 'large-100';
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
    onclose?: () => void;
    onshow?: () => void;
    onhide?: () => void;
    onaftershow?: () => void;
    onafterhide?: () => void;
  } = $props();
  let dialog: HTMLDialogElement;
  let previous: HTMLElement | null = null;
  let mounted = $state(false);
  let closing = $state(false);
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  function cancelExit() {
    clearTimeout(closeTimer);
    closeTimer = undefined;
    closing = false;
  }
  function startExit() {
    if (closeTimer !== undefined) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof dialog.animate !== 'function') {
      dialog.close();
      return;
    }
    closing = true;
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      if (!open && dialog.open) dialog.close();
      closing = false;
    }, 180);
  }
  const headingId = $props.id();
  setContext(surfaceContext, true);
  export function showOverlay() {
    open = true;
  }
  export function hideOverlay() {
    open = false;
  }
  export function toggleOverlay() {
    open = !open;
  }
  function closed() {
    cancelExit();
    open = false;
    onclose?.();
    onhide?.();
    onafterhide?.();
    previous?.focus();
    previous = null;
  }
  onMount(() => {
    mounted = true;
    const command = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail.source && !open && detail.command !== '--hide') previous = detail.source;
      if (detail.command === '--hide') hideOverlay();
      else if (detail.command === '--toggle') toggleOverlay();
      else showOverlay();
    };
    dialog.addEventListener('woopify-command', command);
    return () => {
      cancelExit();
      dialog.removeEventListener('woopify-command', command);
      if (dialog.open) dialog.close();
    };
  });
  $effect(() => {
    if (!mounted) return;
    if (open) cancelExit();
    if (open && !dialog.open) {
      if (!previous || !document.contains(previous))
        previous = document.activeElement as HTMLElement;
      dialog.showModal();
      onshow?.();
      void tick().then(() => onaftershow?.());
    } else if (!open && dialog.open) startExit();
  });
</script>

<dialog
  {id}
  bind:this={dialog}
  aria-label={accessibilityLabel ?? (!heading ? 'Dialog' : undefined)}
  aria-labelledby={heading ? headingId : undefined}
  data-size={size}
  data-closing={closing}
  oncancel={(event) => {
    event.preventDefault();
    hideOverlay();
  }}
  onclose={closed}
>
  <header>
    {#if heading}<h1 id={headingId}>{heading}</h1>{:else}<span></span>{/if}<button
      type="button"
      aria-label="Close dialog"
      onclick={hideOverlay}><Icon type="x" /></button
    >
  </header>
  <div class="body" data-padding={padding}>{@render children?.()}</div>
  {#if primaryAction || secondaryActions}<footer>
      {@render secondaryActions?.()}{@render primaryAction?.()}
    </footer>{/if}
</dialog>

<style>
  @reference 'tailwindcss';
  dialog {
    @apply m-auto overflow-hidden rounded-3xl p-0 text-[13px] leading-5;
    background: #fff;
    color: #101010;
    border: 0;
    box-sizing: border-box;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-weight: 400;
    letter-spacing: -0.13px;
    width: min(620px, calc(100vw - 32px));
    max-height: calc(100dvh - 48px);
    box-shadow:
      0 2px 3px -1px rgb(0 0 0 / 6%),
      0 4px 6px -2px rgb(0 0 0 / 6%),
      0 8px 12px -4px rgb(0 0 0 / 6%),
      0 16px 24px -6px rgb(0 0 0 / 6%),
      0 32px 48px -8px rgb(0 0 0 / 6%),
      0 0 0 1px rgb(0 0 0 / 8%);
  }
  dialog:modal {
    overscroll-behavior: contain;
  }
  dialog::backdrop {
    background: #0007;
    overflow: hidden;
    overscroll-behavior: contain;
  }
  dialog[data-size='small-100'] {
    width: min(320px, calc(100vw - 32px));
  }
  dialog[data-size='small'] {
    width: min(440px, calc(100vw - 32px));
  }
  dialog[data-size='large'] {
    width: min(800px, calc(100vw - 32px));
  }
  dialog[data-size='large-100'] {
    width: min(1040px, calc(100vw - 32px));
  }
  header {
    @apply flex items-center justify-between gap-4 px-5 py-4;
    padding-inline-end: 16px;
  }
  h1 {
    @apply text-[15px] font-medium;
    margin: 0;
    line-height: 22px;
    letter-spacing: -0.3px;
  }
  header button {
    @apply inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1;
    inline-size: 28px;
    block-size: 28px;
    color: #101010;
    border: 0;
    background: #fff;
    box-shadow:
      0 0 0 1px #00000014,
      0 2px 3px -1px #0000000a,
      0 4px 6px -2px #0000000a,
      0 8px 24px -6px #00000014;
  }
  header button :global(span) {
    color: inherit !important;
  }
  header button:focus-visible {
    outline: 2px solid #005bd3;
  }
  .body {
    @apply overflow-auto px-5 py-1;
    max-height: calc(100dvh - 210px);
  }
  .body[data-padding='none'] {
    padding: 0;
  }
  footer {
    @apply flex flex-wrap justify-end gap-2 px-4 pt-3 pb-4;
  }
  footer
    :global(.woopify-button[data-variant='secondary']:not([aria-disabled='true']):not(:disabled)) {
    --button-fill: #fff;
    --button-hover: #f7f7f7;
    --button-pressed: #ebebeb;
    box-shadow:
      0 0 0 1px #00000014,
      0 2px 3px -1px #0000000a,
      0 4px 6px -2px #0000000a,
      0 8px 24px -6px #00000014;
  }
  header button:hover {
    background: #f7f7f7;
  }
  header button :global(svg) {
    inline-size: 20px;
    block-size: 20px;
  }
  dialog {
    opacity: 0;
    translate: 0 12px;
    transition:
      width 240ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 200ms ease-out,
      translate 200ms ease-out,
      display 200ms,
      overlay 200ms;
    transition-behavior: allow-discrete;
  }
  dialog[open] {
    opacity: 1;
    translate: 0;
  }
  dialog[open][data-closing='true'] {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
    transition:
      opacity 180ms ease-in,
      transform 180ms ease-in;
  }
  dialog[data-closing='true']::backdrop {
    opacity: 0;
    transition: opacity 180ms ease-in;
  }
  @starting-style {
    dialog[open] {
      opacity: 0;
      translate: 0 12px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog,
    dialog[open] {
      translate: none;
      transition-duration: 80ms;
      transition-property: opacity, display, overlay;
    }
    @starting-style {
      dialog[open] {
        translate: none;
      }
    }
  }
</style>
