<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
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
  const headingId = $props.id();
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
    dialog.addEventListener('volaris-command', command);
    return () => {
      dialog.removeEventListener('volaris-command', command);
      if (dialog.open) dialog.close();
    };
  });
  $effect(() => {
    if (!mounted) return;
    if (open && !dialog.open) {
      if (!previous || !document.contains(previous))
        previous = document.activeElement as HTMLElement;
      dialog.showModal();
      onshow?.();
      void tick().then(() => onaftershow?.());
    } else if (!open && dialog.open) dialog.close();
  });
</script>

<dialog
  {id}
  bind:this={dialog}
  aria-label={accessibilityLabel ?? (!heading ? 'Dialog' : undefined)}
  aria-labelledby={heading ? headingId : undefined}
  data-size={size}
  onclose={closed}
>
  <header>
    {#if heading}<h1 id={headingId}>{heading}</h1>{:else}<span></span>{/if}<button
      type="button"
      aria-label="Close dialog"
      onclick={hideOverlay}>×</button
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
    @apply m-auto overflow-hidden rounded-2xl p-0 text-[13px];
    background: #fff;
    color: #303030;
    border: 1px solid #d6d6d6;
    width: min(620px, calc(100vw - 32px));
    max-height: calc(100dvh - 48px);
    box-shadow: 0 24px 64px #0004;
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
    background: #f7f7f7;
    border-bottom: 1px solid #e5e5e5;
  }
  h1 {
    @apply text-[15px] font-semibold;
  }
  header button {
    @apply cursor-pointer rounded px-1;
    font-size: 24px;
    line-height: 24px;
    color: #616161;
    border: 0;
    background: transparent;
  }
  header button:focus-visible {
    outline: 2px solid #005bd3;
  }
  .body {
    @apply overflow-auto p-5;
    max-height: calc(100dvh - 210px);
  }
  .body[data-padding='none'] {
    padding: 0;
  }
  footer {
    @apply flex flex-wrap justify-end gap-2 px-5 py-4;
    border-top: 1px solid #e5e5e5;
  }
</style>
