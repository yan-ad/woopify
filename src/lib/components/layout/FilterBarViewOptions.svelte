<script lang="ts">
  import Button from '../actions/Button.svelte';
  import Select from '../forms/Select.svelte';
  import Switch from '../forms/Switch.svelte';
  import Icon from '../content/Icon.svelte';
  import type { FilterColumn, FilterViewToggle } from './filter-bar-types';
  let {
    columns,
    rowsPerPageOptions = [],
    rowsPerPage = 50,
    rowsPerPageLabel = 'Rows per page',
    onrowsperpagechange,
    sortOptions,
    sortBy,
    toggles,
    columnsLabel,
    sortLabel,
    oncolumnschange,
    onsortchange,
    ontogglechange,
  }: {
    columns: FilterColumn[];
    rowsPerPageOptions?: number[];
    rowsPerPage?: number;
    rowsPerPageLabel?: string;
    onrowsperpagechange?: (size: number) => void;
    sortOptions: { value: string; label: string }[];
    sortBy: string;
    toggles: FilterViewToggle[];
    columnsLabel: string;
    sortLabel: string;
    oncolumnschange: (columns: FilterColumn[]) => void;
    onsortchange: (value: string) => void;
    ontogglechange: (key: string, checked: boolean) => void;
  } = $props();
  const pageSizes = $derived(
    [...new Set(rowsPerPageOptions.filter((size) => Number.isSafeInteger(size) && size > 0))].slice(
      0,
      5,
    ),
  );
  const uid = $props.id();
  let dragging = $state<string | null>(null);
  let announcement = $state('');
  let canScrollUp = $state(false);
  let canScrollDown = $state(false);
  function columnScroll(node: HTMLOListElement) {
    const update = () => {
      canScrollUp = node.scrollTop > 1;
      canScrollDown = node.scrollTop + node.clientHeight < node.scrollHeight - 1;
    };
    node.addEventListener('scroll', update, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    resize?.observe(node);
    const mutation = new MutationObserver(update);
    mutation.observe(node, { childList: true, subtree: true, characterData: true });
    update();
    return {
      destroy() {
        node.removeEventListener('scroll', update);
        resize?.disconnect();
        mutation.disconnect();
      },
    };
  }
  function reorder(from: number, to: number) {
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      to >= columns.length ||
      columns[from].locked ||
      columns[to].locked
    )
      return;
    const next = [...columns];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    oncolumnschange(next);
    announcement = `${item.label} moved to position ${to + 1}`;
  }
</script>

<div class="view-options" role="group" aria-label="View options">
  {#if pageSizes.length}<section class="page-size-section" aria-label={rowsPerPageLabel}>
      <h3>{rowsPerPageLabel}</h3>
      <div class="page-sizes" role="group" aria-label={rowsPerPageLabel}>
        {#each pageSizes as size}<button
            type="button"
            class="page-size"
            aria-pressed={rowsPerPage === size}
            onclick={() => onrowsperpagechange?.(size)}>{size}</button
          >{/each}
      </div>
    </section>{/if}
  {#if sortOptions.length}<div class="setting-row">
      <Icon type="sort" /><span>{sortLabel}</span>
      <div class="sort-select">
        <Select
          accessibilityLabel={sortLabel}
          options={sortOptions}
          value={sortBy}
          onchange={(e) => onsortchange((e.target as HTMLSelectElement).value)}
        />
      </div>
    </div>{/if}
  {#each toggles as toggle}<div class="setting-row">
      <Icon type={toggle.icon ?? 'collection'} /><span>{toggle.label}</span><Switch
        accessibilityLabel={toggle.label}
        checked={toggle.checked ?? false}
        disabled={toggle.disabled}
        onchange={(event) => ontogglechange(toggle.key, (event.target as HTMLInputElement).checked)}
      />
    </div>{/each}
  {#if columns.length}<section class="columns" aria-label={columnsLabel}>
      <h3>{columnsLabel}</h3>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Scrollable column list must be keyboard scrollable.) -->
      <ol
        use:columnScroll
        class:fade-top={canScrollUp}
        class:fade-bottom={canScrollDown}
        tabindex="0"
        aria-label={`${columnsLabel} list`}
      >
        {#each columns as column, index (column.key)}
          <!-- svelte-ignore a11y_no_noninteractive_element_interactions (Drag-and-drop has keyboard equivalents on the handle.) -->
          <li
            class:dragging={dragging === column.key}
            ondragover={(event) => {
              event.preventDefault();
              if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            }}
            ondrop={(event) => {
              event.preventDefault();
              if (dragging)
                reorder(
                  columns.findIndex((c) => c.key === dragging),
                  index,
                );
              dragging = null;
            }}
          >
            <button
              type="button"
              class="drag-handle"
              draggable={!column.locked}
              disabled={column.locked}
              aria-label={`Reorder ${column.label}`}
              aria-describedby={`${uid}-reorder-help`}
              ondragstart={(event) => {
                dragging = column.key;
                event.dataTransfer?.setData('text/plain', column.key);
                if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
              }}
              ondragend={() => (dragging = null)}
              onkeydown={(event) => {
                if (
                  event.key === 'ArrowUp' ||
                  event.key === 'ArrowDown' ||
                  event.key === 'Home' ||
                  event.key === 'End'
                ) {
                  event.preventDefault();
                  reorder(
                    index,
                    event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? columns.length - 1
                        : index + (event.key === 'ArrowDown' ? 1 : -1),
                  );
                }
              }}><Icon type="drag-handle" /></button
            >
            <span class:hidden-column={column.visible === false}>{column.label}</span>
            <Button
              variant="tertiary"
              icon={column.visible === false ? 'hide' : 'view'}
              accessibilityLabel={`${column.visible === false ? 'Show' : 'Hide'} ${column.label} column`}
              disabled={column.locked}
              onclick={() =>
                oncolumnschange(
                  columns.map((c) =>
                    c.key === column.key ? { ...c, visible: c.visible === false } : c,
                  ),
                )}
            />
          </li>
        {/each}
      </ol>
      <p id={`${uid}-reorder-help`} class="sr-only">
        Use arrow keys, Home, or End on a reorder handle to move a column.
      </p>
    </section>{/if}
  <span class="sr-only" role="status">{announcement}</span>
</div>

<style>
  .view-options {
    min-width: 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    max-block-size: min(480px, calc(100dvh - 32px));
    padding: 8px;
    color: #101010;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .setting-row,
  .page-size-section {
    flex-shrink: 0;
  }
  .columns {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    min-block-size: 0;
  }
  .columns > h3 {
    flex-shrink: 0;
  }
  .setting-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    padding-inline: 4px;
  }
  .setting-row > span {
    flex: 1;
  }
  .sort-select {
    max-width: 160px;
  }
  .sort-select :global(.control) {
    box-shadow: none;
  }
  .sort-select :global(button.woopify-select-trigger) {
    padding: 4px;
    min-height: 28px;
  }
  .view-options:has(> .setting-row, > .page-size-section) > .columns {
    border-top: 1px solid #f2f2f2;
    margin-top: 8px;
    padding-top: 8px;
  }
  h3 {
    margin: 0;
    padding: 4px;
    font-size: 13px;
    line-height: 20px;
    font-weight: 600;
    color: #4a4a4a;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    min-block-size: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    padding-inline: 2px;
    --fade-start: 0px;
    --fade-end: 0px;
    mask-image: linear-gradient(
      to bottom,
      transparent,
      black var(--fade-start),
      black calc(100% - var(--fade-end)),
      transparent
    );
  }
  ol.fade-top {
    --fade-start: 20px;
  }
  ol.fade-bottom {
    --fade-end: 20px;
  }
  ol:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: -2px;
  }
  li {
    display: flex;
    gap: 8px;
    align-items: center;
    min-height: 26px;
    margin: 0;
    padding: 0 4px;
    border-radius: 6px;
  }
  li:hover {
    background: #f7f7f7;
  }
  li > span {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .hidden-column {
    color: #616161;
  }
  .page-size-section {
    margin-block-end: 8px;
  }
  .page-size-section h3 {
    color: #616161;
  }
  .page-sizes {
    display: flex;
    padding: 2px;
    border-radius: 12px;
    background: #f1f1f1;
  }
  .page-size {
    flex: 1;
    min-inline-size: 0;
    min-block-size: 28px;
    padding: 2px 8px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #616161;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .page-size[aria-pressed='true'] {
    background: #fff;
    color: #303030;
    box-shadow:
      0 0 0 1px #00000014,
      0 1px 3px #00000021;
  }
  .page-size:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: -2px;
  }
  .dragging {
    opacity: 0.5;
  }
  .drag-handle {
    display: grid;
    place-items: center;
    flex: none;
    width: 16px;
    height: 24px;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 4px;
    color: inherit;
    background: transparent;
    cursor: grab;
  }
  .drag-handle:focus-visible {
    outline: 2px solid #005bd3;
  }
  .drag-handle:disabled {
    cursor: default;
    opacity: 0.4;
  }
  li :global(.woopify-button) {
    color: inherit;
  }
  li :global(.woopify-button .icon svg) {
    width: 16px;
    height: 16px;
    inline-size: 16px;
    block-size: 16px;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
