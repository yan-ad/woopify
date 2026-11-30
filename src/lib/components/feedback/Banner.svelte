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
    <div class="content">
      <span class="icon" aria-hidden="true"
        >{tone === 'success' ? '✓' : tone === 'warning' || tone === 'critical' ? '!' : 'i'}</span
      >
      {#if heading}<h3>{heading}</h3>{/if}<span class="body">{@render children?.()}</span>
    </div>
    {#if secondaryActions}<div class="actions">
        {@render secondaryActions()}
      </div>{/if}
    {#if dismissible}<button type="button" aria-label="Dismiss notification" onclick={dismiss}
        >×</button
      >{/if}
  </section>{/if}

<style>
  section {
    position: relative;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px 16px;
    padding: 16px;
    border-radius: 20px;
    background: #eaf4ff;
    color: #123b61;
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
  }
  section[data-tone='auto'],
  section[data-tone='neutral'] {
    background: #f3f3f3;
    color: #303030;
  }
  section[data-tone='success'] {
    background: #e8fcd9;
    color: #0f2400;
  }
  section[data-tone='warning'],
  section[data-tone='caution'] {
    background: #fff5db;
    color: #654400;
  }
  section[data-tone='critical'] {
    background: #fff0ee;
    color: #8e1f0b;
  }
  .content {
    flex: 1;
    min-width: 0;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    margin-right: 6px;
    vertical-align: top;
    border-radius: 50%;
    border: 1.5px solid currentColor;
    font-weight: 500;
  }
  section[data-tone='success'] .icon {
    border: 0;
    background: #5ecb10;
    color: #0f2400;
  }
  h3 {
    display: inline;
    margin: 0 6px 0 0;
    font: inherit;
    font-weight: 500;
  }
  .body {
    color: inherit;
  }
  section[data-tone='success'] .body {
    color: #214b03;
  }
  .body :global(p) {
    display: inline;
    margin: 0;
    font: inherit;
    line-height: inherit;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .actions :global(button),
  .actions :global(a) {
    min-height: 28px;
    padding: 6px 12px;
    border: 0;
    border-radius: 9999px;
    background: transparent;
    box-shadow: none;
    color: inherit;
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    letter-spacing: -0.12px;
  }
  section > button {
    position: absolute;
    top: -6px;
    right: -5px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 4px;
    cursor: pointer;
    border-radius: 50%;
    background: inherit;
    border: 0;
    color: inherit;
    font-size: 16px;
    line-height: 16px;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
</style>
