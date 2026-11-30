<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps, Tone } from '../../types';
  let {
    children,
    id,
    heading = '',
    tone = 'info',
    dismissible = false,
    hidden = $bindable(false),
    secondaryActions,
    ondismiss,
    onafterhide,
  }: ChildrenProps & {
    heading?: string;
    tone?: Tone;
    dismissible?: boolean;
    hidden?: boolean;
    secondaryActions?: Snippet;
    ondismiss?: (e: Event) => void;
    onafterhide?: () => void;
  } = $props();
  function dismiss() {
    const e = new Event('dismiss', { cancelable: true });
    ondismiss?.(e);
    if (!e.defaultPrevented) {
      hidden = true;
      onafterhide?.();
    }
  }
</script>

{#if !hidden}<section {id} data-tone={tone} role={tone === 'critical' ? 'alert' : 'status'}>
    <span class="icon" aria-hidden="true"
      >{tone === 'success' ? '✓' : tone === 'warning' || tone === 'critical' ? '!' : 'i'}</span
    >
    <div>
      {#if heading}<h3>{heading}</h3>{/if}{@render children?.()}{#if secondaryActions}<div
          class="actions"
        >
          {@render secondaryActions()}
        </div>{/if}
    </div>
    {#if dismissible}<button type="button" aria-label="Dismiss notification" onclick={dismiss}
        >×</button
      >{/if}
  </section>{/if}

<style>
  @reference 'tailwindcss';
  section {
    @apply flex items-start gap-3 rounded-xl p-4 text-[13px];
    background: #eaf4ff;
    color: #123b61;
    border: 1px solid #bfdcff;
  }
  section[data-tone='auto'],
  section[data-tone='neutral'] {
    background: #f3f3f3;
    border-color: #dedede;
    color: #303030;
  }
  section[data-tone='success'] {
    background: #e3f5e9;
    border-color: #b0dfbd;
    color: #12532d;
  }
  section[data-tone='warning'],
  section[data-tone='caution'] {
    background: #fff5db;
    border-color: #f4d88e;
    color: #654400;
  }
  section[data-tone='critical'] {
    background: #fff0ee;
    border-color: #f6b7af;
    color: #8e1f0b;
  }
  .icon {
    @apply inline-flex shrink-0 items-center justify-center rounded-full font-bold;
    width: 20px;
    height: 20px;
    border: 1.5px solid currentColor;
  }
  h3 {
    @apply mb-1 text-[13px] font-semibold;
  }
  section > div {
    flex: 1;
    min-width: 0;
  }
  .actions {
    @apply mt-3 flex gap-2;
  }
  button {
    @apply cursor-pointer rounded px-1;
    background: transparent;
    border: 0;
    color: inherit;
    font-size: 22px;
    line-height: 20px;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
  }
</style>
