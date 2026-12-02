<script lang="ts">
  import Button from '../actions/Button.svelte';
  import { feedbackExit } from '../../utilities/feedback-exit';
  import Spinner from '../feedback/Spinner.svelte';
  import type { ToastEntry } from '../../utilities/toast-types';
  let { entry }: { entry: ToastEntry } = $props();
  let card: HTMLDivElement;
  let returnFocus: HTMLElement | null = null;
  function rememberFocus() {
    if (document.activeElement instanceof HTMLElement && !card.contains(document.activeElement))
      returnFocus = document.activeElement;
  }
  $effect(() => {
    if (entry.showing) rememberFocus();
  });
  function dismiss() {
    if (card.contains(document.activeElement) && returnFocus?.isConnected) returnFocus.focus();
    entry.dismiss();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions (Non-interactive notification container tracks pointer/focus only to pause its timer.) -->
<div
  bind:this={card}
  use:feedbackExit={entry.showing}
  class="toast"
  class:is-error={entry.isError}
  hidden={!entry.showing}
  inert={!entry.showing}
  aria-hidden={!entry.showing}
  onpointerenter={() => entry.pause('hover')}
  onpointerleave={() => entry.resume('hover')}
  onfocusin={() => entry.pause('focus')}
  onfocusout={(event) => {
    if (!card.contains(event.relatedTarget as Node)) entry.resume('focus');
  }}
  onkeydown={(event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    }
  }}
>
  {#if entry.loading}<span class="loading-indicator" aria-hidden="true"><Spinner /></span>{/if}
  <span class="message">{entry.message}</span>
  {#if entry.action}<div class="action">
      <Button variant="tertiary" onclick={entry.activate}>{entry.action}</Button>
    </div>{/if}
  <div class="dismiss">
    <Button variant="tertiary" icon="x" accessibilityLabel={entry.dismissLabel} onclick={dismiss} />
  </div>
</div>

<style>
  :global([data-feedback-morphing]) .toast {
    transition: none !important;
  }

  .toast {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    pointer-events: auto;
    max-inline-size: min(560px, 100%);
    box-sizing: border-box;
    padding: 10px 14px;
    border-radius: 999px;
    --toast-background: #0a0a0a;
    background: var(--toast-background);
    color: #f2f2f2;
    box-shadow:
      0 2px 4px #0003,
      0 8px 20px #00000026;
    font-size: 14px;
    line-height: 20px;
    opacity: 1;
    translate: 0;
    scale: 1;
    clip-path: inset(0 round 999px);
    transform-origin: center top;
    transition:
      opacity 180ms ease,
      scale 420ms cubic-bezier(0.22, 1, 0.36, 1),
      clip-path 420ms cubic-bezier(0.22, 1, 0.36, 1),
      display 300ms;
    transition-behavior: allow-discrete;
  }
  .toast[hidden] {
    display: none;
    opacity: 0;
    translate: 0 calc(-100% - 16px);
    transition:
      translate 300ms cubic-bezier(0.4, 0, 1, 1),
      opacity 70ms linear 230ms,
      display 300ms;
    transition-behavior: allow-discrete;
  }
  .toast.is-error {
    --toast-background: #c5280c;
    color: #fff;
  }
  .action :global(.woopify-button) {
    color: inherit;
    background: #ffffff21;
    white-space: nowrap;
  }
  .action :global(.woopify-button:hover) {
    background: #ffffff38;
  }
  @starting-style {
    .toast {
      opacity: 0;
      translate: 0;
      scale: 0.9 0.7;
      clip-path: inset(10% calc(50% - 22px) round 999px);
    }
  }
  .loading-indicator {
    display: inline-flex;
    flex: none;
    --woopify-spinner-color: currentColor;
  }
  .message {
    overflow-wrap: anywhere;
    min-inline-size: 0;
    flex: 1;
  }
  .dismiss {
    display: inline-flex;
    flex: none;
    margin-inline-start: auto;
  }
  .dismiss :global(.woopify-button[data-icon-only='true']) {
    background: var(--toast-background);
    color: #fff;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    aspect-ratio: 1;
    min-block-size: 24px;
    min-inline-size: 24px !important;
    max-inline-size: 24px;
    padding: 4px;
  }
  .dismiss :global(.woopify-button:hover) {
    background: var(--toast-background);
  }
  .dismiss :global(svg) {
    width: 16px;
    height: 16px;
  }
  .dismiss :global(.woopify-button:focus-visible) {
    outline-color: #8cc8ff;
  }
  @media (prefers-reduced-motion: reduce) {
    .toast,
    .toast[hidden] {
      translate: none;
      scale: 1;
      clip-path: none;
      transition:
        opacity 80ms linear,
        display 80ms;
      transition-behavior: allow-discrete;
    }
    @starting-style {
      .toast {
        translate: none;
        scale: 1;
        clip-path: none;
      }
    }
  }
  @media (forced-colors: active) {
    .toast {
      --toast-background: Canvas;
      background: var(--toast-background);
      color: CanvasText;
      border: 1px solid CanvasText;
    }
  }
</style>
