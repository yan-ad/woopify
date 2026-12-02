<script lang="ts">
  import { tick } from 'svelte';
  import { feedbackPhase } from '../../utilities/feedback-portal';
  import ToastItem from './ToastItem.svelte';
  import { toastEntries } from '../../utilities/toast-viewport';
  let hovered = $state(false);
  let focused = $state(false);
  const expanded = $derived(hovered || focused);
  const entries = $derived([...$toastEntries].reverse());
  let heights = $state<Record<string, number>>({});
  const visible = $derived(entries.filter((entry) => entry.showing));
  const offsets = $derived.by(() => {
    let offset = 0;
    return Object.fromEntries(
      visible.map((entry) => {
        const current = offset;
        offset += (heights[entry.id] ?? 40) + 12;
        return [entry.id, current];
      }),
    );
  });
  const stackHeight = $derived(
    !visible.length
      ? 0
      : expanded
        ? visible.reduce((sum, entry) => sum + (heights[entry.id] ?? 40) + 12, -12)
        : (heights[visible[0].id] ?? 40) + Math.min(visible.length - 1, 2) * 8,
  );
  function measure(node: HTMLDivElement, id: string) {
    const update = () => {
      const height = node.offsetHeight;
      if (height > 0 && heights[id] !== height) heights = { ...heights, [id]: height };
    };
    update();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(node);
    return { destroy: () => observer?.disconnect() };
  }
  $effect(() => {
    const current = $toastEntries.filter((entry) => entry.showing);
    if (expanded) current.forEach((entry) => entry.pause('stack'));
    return () => current.forEach((entry) => entry.resume('stack'));
  });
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

<!-- svelte-ignore a11y_no_static_element_interactions (Notification region tracks aggregate hover/focus to pause all timers.) -->
<div
  class="toast-viewport"
  class:expanded
  role="region"
  aria-label="Notifications"
  onpointerenter={() => (hovered = true)}
  onpointerleave={() => (hovered = false)}
  onfocusin={() => (focused = true)}
  onfocusout={(event) => {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node))
      focused = false;
  }}
>
  <div class="toast-stack" data-expanded={expanded} style:block-size={`${stackHeight}px`}>
    {#each entries as entry (entry.id)}
      {@const index = entries
        .filter((item) => item.showing)
        .findIndex((item) => item.id === entry.id)}
      <div
        class="toast-position"
        data-first={index === 0}
        use:measure={entry.id}
        style:--expanded-offset={`${offsets[entry.id] ?? 0}px`}
        hidden={!entry.showing || $feedbackPhase !== 'toast'}
        style:--stack-index={Math.max(0, index)}
        style:z-index={entries.length - Math.max(0, index)}
      >
        <ToastItem entry={{ ...entry, showing: entry.showing && $feedbackPhase === 'toast' }} />
      </div>
    {/each}
  </div>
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
  .toast-viewport {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .toast-stack {
    display: grid;
    justify-items: center;
    align-content: start;
    grid-auto-rows: max-content;
    inline-size: 100%;
  }
  .toast-position {
    grid-area: 1 / 1;
    align-self: start;
    max-inline-size: 100%;
    transform-origin: top center;
    transform: translateY(calc(min(var(--stack-index), 2) * 8px))
      scale(calc(1 - min(var(--stack-index), 2) * 0.04));
    opacity: max(0.12, calc(1 - var(--stack-index) * 0.22));
  }
  .toast-position[hidden] {
    display: none;
  }
  .toast-stack[data-expanded='true'] {
    gap: 12px;
    max-block-size: calc(100dvh - 100px);
    overflow-y: auto;
    pointer-events: auto;
    padding: 0;
  }
  .toast-stack[data-expanded='true'] .toast-position {
    transform: translateY(var(--expanded-offset)) scale(1);
    opacity: 1;
  }
  .toast-position[data-first='true'] {
    transform: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .toast-position {
      transition:
        transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 220ms ease;
    }
    .toast-stack {
      transition: block-size 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }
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
