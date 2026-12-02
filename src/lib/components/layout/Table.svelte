<script lang="ts">
  import { onMount, setContext, type Snippet } from 'svelte';
  import PageRange from './PageRange.svelte';
  import Tooltip from '../overlays/Tooltip.svelte';
  import { tableInteractionContext } from './table-context';
  import { installTableShortcuts } from './table-interactions';
  import Button from '../actions/Button.svelte';
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    caption?: string;
    /** Optional inclusive range for the currently rendered page. */
    start?: number;
    end?: number;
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
    start,
    end,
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
  let root: HTMLDivElement;
  setContext(tableInteractionContext, { loading: () => loading });
  onMount(() =>
    installTableShortcuts(root, () => ({
      enabled: paginate,
      loading,
      next: hasNextPage,
      previous: hasPreviousPage,
      onnext: () => onnextpage?.(),
      onprevious: () => onpreviouspage?.(),
    })),
  );
  function enhance(table: HTMLTableElement) {
    function update() {
      const headers = Array.from(table.querySelectorAll('thead th'));
      for (const cell of table.querySelectorAll<HTMLTableCellElement>('.empty-state-cell')) {
        const count = Math.max(1, headers.length);
        if (cell.colSpan !== count) cell.colSpan = count;
      }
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
<div
  {id}
  bind:this={root}
  class="table-component"
  data-variant={variant}
  data-woopify-pagination={paginate || undefined}
>
  {#if filters}<div class="filters">{@render filters()}</div>{/if}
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
      <Button
        variant="tertiary"
        accessibilityLabel="Previous"
        icon="chevron-left"
        interestFor={`${uid}-previous-tip`}
        disabled={!hasPreviousPage || loading}
        onclick={onpreviouspage}
      />
      {#if start !== undefined && end !== undefined}<PageRange {start} {end} />{/if}
      <Button
        variant="tertiary"
        accessibilityLabel="Next"
        icon="chevron-right"
        interestFor={`${uid}-next-tip`}
        disabled={!hasNextPage || loading}
        onclick={onnextpage}
      />
    </nav>
    <Tooltip id={`${uid}-previous-tip`}>Previous page · J</Tooltip>
    <Tooltip id={`${uid}-next-tip`}>Next page · K</Tooltip>{/if}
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
  .filters {
    padding: 8px;
  }
  .scroll {
    overflow: auto;
    max-inline-size: 100%;
    overscroll-behavior-x: contain;
    overscroll-behavior-y: auto;
  }
  .scroll:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: -2px;
  }
  table {
    inline-size: 100%;
    table-layout: fixed;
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
  table :global(tbody tr[data-clickable='true']:hover) {
    background: #fafafa;
  }
  table:has(> :global(tbody > .empty-state-row:only-child)) > :global(thead) {
    display: none;
  }
  table :global(.empty-state-row) {
    background: transparent;
  }
  table :global(.empty-state-row > .empty-state-cell) {
    padding: 40px 24px;
    text-align: center;
  }
  table :global(.empty-state-cell > .empty-state) {
    inline-size: 100%;
    padding: 0;
    min-block-size: 112px;
  }
  [data-variant='list'] table :global(.empty-state-row) {
    display: block;
    padding: 0;
  }
  [data-variant='list'] table :global(.empty-state-row > .empty-state-cell) {
    display: block;
    padding: 40px 24px;
  }
  nav {
    @apply flex justify-start;
    gap: 4px;
    align-items: center;
    position: relative;
    background: white;
    padding: 8px;
    border-block-start: 0;
  }
  :global([dir='rtl']) nav :global(svg) {
    transform: scaleX(-1);
  }
  .loading {
    @apply sr-only;
  }
  table[aria-busy='true'] :global(tbody) {
    opacity: 0.2;
  }
  [data-variant='list'] .scroll {
    border-radius: 20px;
  }
  [data-variant='list'] table {
    display: block;
    font-size: 0.8125rem;
    line-height: 20px;
  }
  [data-variant='list'] table :global(thead) {
    display: none;
  }
  [data-variant='list'] table :global(tbody) {
    display: block;
  }
  [data-variant='list'] table :global(tbody tr) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 8px 16px;
    padding: 12px 16px;
  }
  [data-variant='list'] table :global(tbody tr + tr) {
    border-block-start: 0;
  }
  [data-variant='list'] table :global(tbody tr[data-clickable='true']:hover) {
    background: transparent;
  }
  [data-variant='list'] table :global(tbody tr > *) {
    display: block;
    min-inline-size: 0;
    padding: 0;
    border: 0;
    position: static;
    overflow-wrap: anywhere;
    text-align: start;
    grid-column: 1 / -1;
  }
  [data-variant='list'] table :global(td[data-list-slot='kicker']) {
    color: #4a4a4a;
  }
  [data-variant='list'] table :global(td[data-list-slot='primary']) {
    grid-column: 1;
    font-weight: 600;
  }
  [data-variant='list'] table :global(td[data-list-slot='secondary']) {
    grid-column: 2;
    text-align: end;
    font-weight: 600;
  }
  [data-variant='list'] table :global(td[data-list-slot='labeled']) {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    text-align: end;
  }
  [data-variant='list'] table :global(td[data-list-slot='labeled'])::before {
    content: attr(data-label);
    text-align: start;
    font-weight: 400;
  }
</style>
