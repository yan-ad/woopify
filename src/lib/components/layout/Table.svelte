<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    caption?: string;
    accessibilityLabel?: string;
    hasNextPage?: boolean;
    hasPreviousPage?: boolean;
    loading?: boolean;
    paginate?: boolean;
    variant?: 'auto' | 'list';
    filters?: Snippet;
    onnextpage?: () => void;
    onpreviouspage?: () => void;
  }
  let {
    children,
    id,
    caption,
    accessibilityLabel,
    hasNextPage = false,
    hasPreviousPage = false,
    loading = false,
    paginate = false,
    variant = 'auto',
    filters,
    onnextpage,
    onpreviouspage,
  }: Props = $props();
  const uid = $props.id();
  function enhance(table: HTMLTableElement) {
    function update() {
      const headers = Array.from(table.querySelectorAll('thead th'));
      for (const row of table.querySelectorAll('tbody tr')) {
        Array.from(row.children).forEach((cell, i) => {
          const header = headers[i] as HTMLElement | undefined;
          const el = cell as HTMLElement;
          el.dataset.label = header?.textContent?.trim() ?? '';
          el.dataset.format = header?.dataset.format ?? 'base';
          el.dataset.listSlot = header?.dataset.listSlot ?? 'labeled';
        });
      }
    }
    const observer = new MutationObserver(update);
    observer.observe(table, { childList: true, subtree: true, characterData: true });
    update();
    return {
      destroy() {
        observer.disconnect();
      },
    };
  }
</script>

<!-- Keyboard focus enables scrolling the overflow region. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div {id} class="table-component" data-variant={variant}>
  {@render filters?.()}
  <div
    class="scroll"
    role="region"
    aria-label={accessibilityLabel ?? caption ?? 'Results'}
    tabindex="0"
  >
    <table
      aria-label={!caption ? (accessibilityLabel ?? 'Results') : undefined}
      aria-busy={loading}
      use:enhance
    >
      {#if caption}<caption id={uid}>{caption}</caption>{/if}{@render children?.()}
    </table>
  </div>
  {#if loading}<p role="status" class="loading">Loading results…</p>{/if}{#if paginate}<nav
      aria-label="Table pagination"
    >
      <button type="button" disabled={!hasPreviousPage || loading} onclick={onpreviouspage}
        >Previous</button
      ><button type="button" disabled={!hasNextPage || loading} onclick={onnextpage}>Next</button>
    </nav>{/if}
</div>

<style>
  @reference 'tailwindcss';
  .table-component {
    @apply bg-white text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    container-type: inline-size;
    min-inline-size: 0;
  }
  .scroll {
    overflow: auto;
    max-inline-size: 100%;
    overscroll-behavior: contain;
  }
  .scroll:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: -2px;
  }
  table {
    inline-size: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 0.75rem;
    line-height: 18px;
    letter-spacing: -0.01em;
  }
  caption {
    text-align: start;
    font-weight: 600;
    padding: 12px 16px;
    background: #fafafa;
  }
  table :global(th),
  table :global(td) {
    padding: 6px;
    border-block-start: 0;
    text-align: start;
    vertical-align: middle;
  }
  table :global(thead th) {
    position: sticky;
    inset-block-start: 0;
    background: #f7f7f7;
    color: #4a4a4a;
    font-weight: 500;
    border-block-end: 1px solid transparent;
    z-index: 1;
  }
  table :global(tr > :first-child) {
    padding-inline-start: 12px;
  }
  table :global(tr > :last-child) {
    padding-inline-end: 12px;
  }
  table :global(thead tr:first-child > :first-child) {
    border-radius: 10px 0 0 10px;
  }
  table :global(thead tr:first-child > :last-child) {
    border-radius: 0 10px 10px 0;
  }
  table :global(tbody tr + tr > *) {
    border-block-start: 1px solid #f2f2f2;
  }
  table :global(tbody th) {
    position: sticky;
    inset-inline-start: 0;
    background: white;
  }
  table :global([data-format='numeric']),
  table :global([data-format='currency']) {
    text-align: end;
    font-variant-numeric: tabular-nums;
  }
  table :global(tbody tr:hover) {
    background: #fafafa;
  }
  nav {
    @apply flex justify-end gap-2;
    padding: 12px 16px;
    border-block-start: 1px solid #e3e3e3;
  }
  button {
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 550;
    cursor: pointer;
    background: white;
    color: #303030;
    border: 1px solid #c9c9c9;
    border-radius: 8px;
    padding: 6px 12px;
    box-shadow: 0 1px 0 #0000000d;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  .loading {
    padding: 8px 16px;
    margin: 0;
    color: #616161;
  }
  @container (inline-size < 600px) {
    [data-variant='list'] table :global(thead) {
      display: none;
    }
    [data-variant='list'] table :global(tbody),
    [data-variant='list'] table :global(tr),
    [data-variant='list'] table :global(td) {
      display: block;
    }
    [data-variant='list'] table :global(tr) {
      padding: 8px 0;
      border-block-start: 1px solid #e3e3e3;
    }
    [data-variant='list'] table :global(td) {
      border: 0;
      padding: 4px 16px;
      text-align: start;
    }
    [data-variant='list'] table :global(td[data-list-slot='labeled'])::before {
      content: attr(data-label) ': ';
      font-weight: 600;
    }
    [data-variant='list'] table :global(td[data-list-slot='primary']) {
      font-weight: 600;
    }
    [data-variant='list'] table :global(td[data-list-slot='secondary']),
    [data-variant='list'] table :global(td[data-list-slot='kicker']) {
      color: #616161;
    }
  }
</style>
