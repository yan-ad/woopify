<script lang="ts">
  import { tick } from 'svelte';
  import { feedbackPhase } from '../../utilities/feedback-portal';
  import ToastItem from './ToastItem.svelte';
  import { toastEntries } from '../../utilities/toast-viewport';
  let announcement = $state('');
  let previous = '';
  $effect(() => {
    const text = $toastEntries
      .filter((e) => e.showing && $feedbackPhase === 'toast')
      .map((e) => `${e.id}:${e.message}`)
      .join('|');
    if (!text || text === previous) {
      previous = text;
      return;
    }
    previous = text;
    const message = $toastEntries
      .filter((e) => e.showing && $feedbackPhase === 'toast')
      .map((e) => e.message)
      .join('. ');
    const notify = (document as Document & { ariaNotify?: (text: string) => void }).ariaNotify;
    if (notify) notify.call(document, message);
    else {
      announcement = '';
      void tick().then(() => {
        announcement = message;
      });
    }
  });
</script>

<div class="toast-viewport" role="region" aria-label="Notifications">
  {#each $toastEntries as entry (entry.id)}<ToastItem
      entry={{ ...entry, showing: entry.showing && $feedbackPhase === 'toast' }}
    />{/each}
</div>
<div class="announcement" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>

<style>
  .toast-viewport {
    position: fixed;
    inset: 8px 16px auto;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: #f2f2f2;
    width: auto;
    max-width: none;
    overflow: visible;
    z-index: 10001;
    pointer-events: none;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .toast-viewport:not([popover]) {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .toast-viewport:popover-open {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .announcement {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
