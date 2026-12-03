<script module lang="ts">
  import {
    tableFeatures,
    columnOrderingFeature,
    columnPinningFeature,
    columnSizingFeature,
    columnVisibilityFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    createSortedRowModel,
    createPaginatedRowModel,
    sortFn_alphanumeric,
    sortFn_basic,
    sortFn_datetime,
    sortFn_text,
  } from '@tanstack/table-core';
  import { storeReactivityBindings } from '@tanstack/table-core/store-reactivity-bindings';

  const features = tableFeatures({
    coreReactivityFeature: storeReactivityBindings(),
    columnOrderingFeature,
    columnPinningFeature,
    columnSizingFeature,
    columnVisibilityFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    sortFns: {
      alphanumeric: sortFn_alphanumeric,
      basic: sortFn_basic,
      datetime: sortFn_datetime,
      text: sortFn_text,
    },
  });
</script>

<script lang="ts" generics="T extends Record<string, any>">
  import { onMount, tick, untrack } from 'svelte';
  import {
    constructTable,
    type ColumnDef,
    type Column,
    type RowSelectionState,
    type Updater,
  } from '@tanstack/table-core';
  import { createTableScrollSync } from './table-scroll';
  import { delegateTableRow, installTableShortcuts } from './table-interactions';
  import type { DataTableProps } from './data-table-types';
  import type { FilterColumn } from './filter-bar-types';
  import Tooltip from '../overlays/Tooltip.svelte';
  import PageRange from './PageRange.svelte';
  import FilterBar from './FilterBar.svelte';
  import Checkbox from '../forms/Checkbox.svelte';
  import Button from '../actions/Button.svelte';
  import Menu from '../actions/Menu.svelte';
  import Badge from '../feedback/Badge.svelte';
  import Banner from '../feedback/Banner.svelte';
  import EmptyState from '../feedback/EmptyState.svelte';
  import Icon from '../content/Icon.svelte';
  import { safeHref } from '../../types';
  const uid = $props.id();
  let {
    id = uid,
    data,
    columns,
    getRowId,
    accessibilityLabel = 'Data table',
    selectable = true,
    rowSelectionDisabled = false,
    selectedIds = $bindable([]),
    onselectionchange,
    rowActions = [],
    rowActionsLabel = 'Row actions',
    rowActionsCell,
    filters = [],
    filterValues = $bindable({}),
    onfilterchange,
    filterRow,
    showFilterBar = true,
    viewOptions = true,
    lockFirstColumn = false,
    rowsPerPageOptions = [],
    rowsPerPageLabel = 'Rows per page',
    sorting = $bindable([]),
    onsortingchange,
    pagination = $bindable({ pageIndex: 0, pageSize: 50 }),
    onpaginationchange,
    manual = false,
    rowCount,
    loading = false,
    error,
    emptyHeading = 'No results found',
    emptyIcon = 'search',
    emptyDescription = 'Try changing the filters or search terms for this view',
    emptyActionLabel = 'Clear search and filters',
    clickDelegate,
    rowHref,
    onrowclick,
    toolbar,
  }: DataTableProps<T> = $props();
  const resolve = <V>(updater: Updater<V>, previous: V): V =>
    typeof updater === 'function' ? (updater as (old: V) => V)(previous) : updater;
  let configuredColumns = $state<FilterColumn[]>([]);
  let viewportWidth = $state(800);
  let scrollRegion: HTMLDivElement;
  let originalHead = $state<HTMLTableSectionElement>();
  let floatingRegion = $state<HTMLDivElement>();
  let floating = $state(false);
  let canScrollLeft = $state(false),
    canScrollRight = $state(false);
  const hasHorizontalOverflow = $derived(canScrollLeft || canScrollRight);
  const syncScroll = createTableScrollSync();
  function updateScrollEdges() {
    if (!scrollRegion) return;
    const distance = Math.abs(scrollRegion.scrollLeft);
    canScrollLeft = distance > 1;
    canScrollRight = distance + scrollRegion.clientWidth < scrollRegion.scrollWidth - 1;
  }
  function horizontalScroll(event: Event) {
    const source = event.currentTarget as HTMLElement;
    syncScroll(source, source === scrollRegion ? floatingRegion : scrollRegion);
    updateScrollEdges();
  }
  function scrollHorizontally(direction: -1 | 1) {
    const pinnedWidth = table.getStartTotalSize() + table.getEndTotalSize();
    const distance = Math.max(120, scrollRegion.clientWidth - pinnedWidth - 32);
    scrollRegion.scrollBy({
      left: direction * distance,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  let floatingTop = $state(0),
    floatingLeft = $state(0),
    floatingWidth = $state(0);
  onMount(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!scrollRegion || !originalHead) {
        floating = false;
        canScrollLeft = false;
        canScrollRight = false;
        return;
      }
      updateScrollEdges();
      const region = scrollRegion.getBoundingClientRect();
      const head = originalHead.getBoundingClientRect();
      const appHeader = scrollRegion
        .closest('.woopify-app-root')
        ?.querySelector<HTMLElement>('.app-header');
      const toolbar = document.getElementById('wpadminbar');
      const offset = Math.max(
        0,
        toolbar?.getBoundingClientRect().bottom ?? 0,
        appHeader?.getBoundingClientRect().bottom ?? 0,
      );
      floatingTop = offset;
      floatingLeft = region.left;
      floatingWidth = region.width;
      floating = head.top < offset && region.bottom > offset + head.height;
      void tick().then(() => {
        if (floatingRegion && Math.abs(floatingRegion.scrollLeft - scrollRegion.scrollLeft) >= 1)
          syncScroll(scrollRegion, floatingRegion);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const pageScroll = (event: Event) => {
      if (event.target !== scrollRegion && event.target !== floatingRegion) schedule();
    };
    window.addEventListener('scroll', pageScroll, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
    observer?.observe(scrollRegion);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll', pageScroll, true);
      window.removeEventListener('resize', schedule);
    };
  });
  $effect(() => {
    void configuredColumns;
    void data;
    void viewportWidth;
    void tick().then(() => {
      if (!scrollRegion) return;
      updateScrollEdges();
    });
  });
  $effect(() => {
    const previous = untrack(() => configuredColumns);
    const definitions = new Map(columns.map((column) => [column.id, column]));
    const next = previous
      .filter((column) => definitions.has(column.key))
      .map((column) => ({
        ...column,
        label: definitions.get(column.key)!.header,
        locked: column.key === columns[0]?.id,
      }));
    for (const column of columns)
      if (!next.some((item) => item.key === column.id))
        next.push({
          key: column.id,
          label: column.header,
          visible: column.id === columns[0]?.id || !column.hidden,
          locked: column.id === columns[0]?.id,
        });
    const first = next.find((column) => column.key === columns[0]?.id);
    if (first) {
      first.visible = true;
      next.splice(next.indexOf(first), 1);
      next.unshift(first);
    }
    configuredColumns = next;
  });
  const configurableColumns = $derived(
    lockFirstColumn
      ? configuredColumns.filter((column) => column.key !== columns[0]?.id)
      : configuredColumns,
  );
  function changeColumns(next: FilterColumn[]) {
    const first = configuredColumns.find((column) => column.key === columns[0]?.id);
    configuredColumns =
      lockFirstColumn && first
        ? [first, ...next.filter((column) => column.key !== first.key)]
        : next;
  }
  const activeSorting = $derived(
    lockFirstColumn ? sorting.filter((sort) => sort.id !== columns[0]?.id) : sorting,
  );
  const getValue = (row: T, column: (typeof columns)[number]) =>
    typeof column.accessor === 'function'
      ? column.accessor(row)
      : row[column.accessor ?? column.id];
  const filteredData = $derived(
    data.filter((row) => {
      if (manual) return true;
      if (filterRow) return filterRow(row, filterValues);
      return Object.entries(filterValues).every(([key, values]) => {
        if (!values.length) return true;
        const column = columns.find((c) => c.id === key);
        const value = String(column ? (getValue(row, column) ?? '') : (row[key] ?? ''));
        const field = filters.find((f) => f.key === key);
        if (field?.type === 'dateRange')
          return value.slice(0, 10) >= values[0] && value.slice(0, 10) <= values[1];
        if (field?.type === 'options') return values.includes(value);
        if (field?.type === 'date') return values.includes(value.slice(0, 10));
        return values.some((v) => value.toLocaleLowerCase().includes(v.toLocaleLowerCase()));
      });
    }),
  );
  let measuredColumns = $state<Record<string, number>>({});
  const contentWidths = new Map<HTMLElement, { id: string; width: number }>();
  function measureContent(node: HTMLElement, columnId: string) {
    function update() {
      const width = Math.ceil(node.getBoundingClientRect().width) + 16;
      if (contentWidths.get(node)?.width === width) return;
      contentWidths.set(node, { id: columnId, width });
      const widest = Math.max(
        0,
        ...[...contentWidths.values()]
          .filter((item) => item.id === columnId)
          .map((item) => item.width),
      );
      if (measuredColumns[columnId] !== widest)
        measuredColumns = { ...measuredColumns, [columnId]: widest };
    }
    update();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(node);
    return {
      destroy() {
        observer?.disconnect();
        contentWidths.delete(node);
        const widest = Math.max(
          0,
          ...[...contentWidths.values()]
            .filter((item) => item.id === columnId)
            .map((item) => item.width),
        );
        if (measuredColumns[columnId] !== widest)
          measuredColumns = { ...measuredColumns, [columnId]: widest };
      },
    };
  }
  const hasRowActions = $derived(!!rowActionsCell || rowActions.length > 0);
  let measuredActionSize = $state(44);
  const actionWidths = new Map<HTMLElement, number>();
  function measureActions(node: HTMLElement) {
    const update = () => {
      actionWidths.set(node, Math.ceil(node.getBoundingClientRect().width) + 16);
      measuredActionSize = Math.max(44, ...actionWidths.values());
    };
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    observer?.observe(node);
    update();
    return {
      destroy() {
        observer?.disconnect();
        actionWidths.delete(node);
        measuredActionSize = Math.max(44, ...actionWidths.values());
      },
    };
  }
  const actionSize = $derived(rowActionsCell ? measuredActionSize : 44);
  const definitions = $derived.by<ColumnDef<typeof features, T>[]>(() => [
    ...(selectable
      ? [{ id: '__select', size: 40, enableSorting: false, enableHiding: false }]
      : []),
    ...columns.map((c) => ({
      id: c.id,
      header: c.header,
      accessorFn: (row: T) => getValue(row, c),
      size: Math.max(c.size ?? 160, measuredColumns[c.id] ?? 0),
      enableSorting: c.sortable !== false && !(lockFirstColumn && c.id === columns[0]?.id),
    })),
    ...(hasRowActions
      ? [{ id: '__actions', size: actionSize, enableSorting: false, enableHiding: false }]
      : []),
  ]);
  function setPage(next: typeof pagination) {
    pagination = next;
    onpaginationchange?.(next);
  }
  const table = $derived.by(() =>
    constructTable<typeof features, T>({
      features,
      data: filteredData,
      columns: definitions,
      getRowId,
      state: {
        columnSizing: {},
        sorting: activeSorting,
        pagination,
        rowSelection: Object.fromEntries(selectedIds.map((id) => [id, true])),
        columnVisibility: Object.fromEntries(
          configuredColumns.map((c) => [c.key, c.visible !== false]),
        ),
        columnOrder: [
          ...(selectable ? ['__select'] : []),
          ...configuredColumns.map((c) => c.key),
          ...(hasRowActions ? ['__actions'] : []),
        ],
        columnPinning: {
          start: [...(selectable ? ['__select'] : []), ...(columns[0] ? [columns[0].id] : [])],
          end: hasRowActions ? ['__actions'] : [],
        },
      },
      renderFallbackValue: '',
      onSortingChange: (updater) => {
        sorting = resolve(updater, sorting);
        onsortingchange?.(sorting);
        setPage({ ...pagination, pageIndex: 0 });
      },
      onPaginationChange: (updater) => setPage(resolve(updater, pagination)),
      onRowSelectionChange: (updater) => {
        const next = resolve<RowSelectionState>(
          updater,
          Object.fromEntries(selectedIds.map((id) => [id, true])),
        );
        selectedIds = Object.keys(next).filter((id) => next[id]);
        onselectionchange?.(
          selectedIds,
          data.filter((row) => selectedIds.includes(getRowId(row))),
        );
      },
      manualSorting: manual,
      manualPagination: manual,
      rowCount: manual ? (rowCount ?? data.length) : undefined,
      enableRowSelection: (row) =>
        selectable &&
        !(typeof rowSelectionDisabled === 'function'
          ? rowSelectionDisabled(row.original)
          : rowSelectionDisabled),
      autoResetPageIndex: false,
    }),
  );
  $effect(() => {
    if (
      !manual &&
      pagination.pageIndex > Math.max(0, Math.ceil(filteredData.length / pagination.pageSize) - 1)
    )
      setPage({
        ...pagination,
        pageIndex: Math.max(0, Math.ceil(filteredData.length / pagination.pageSize) - 1),
      });
  });
  const rows = $derived(table.getRowModel().rows);
  $effect(() => {
    if (rows.length || !scrollRegion) return;
    scrollRegion.scrollLeft = 0;
    canScrollLeft = false;
    canScrollRight = false;
    floating = false;
  });
  const total = $derived(manual ? (rowCount ?? data.length) : filteredData.length);
  const showPagination = $derived(
    total > 0 && (table.getCanPreviousPage() || table.getCanNextPage()),
  );
  const start = $derived(total ? pagination.pageIndex * pagination.pageSize + 1 : 0);
  const end = $derived(Math.min(start + rows.length - 1, total));
  const columnOf = (id: string) => columns.find((c) => c.id === id);
  function pinnedStyle(column: Column<typeof features, T>) {
    const pin = column.getIsPinned();
    return `width:${column.getSize()}px;min-width:${column.getSize()}px;${pin ? `position:sticky;${pin === 'start' ? 'inset-inline-start' : 'inset-inline-end'}:${pin === 'start' ? column.getStart('start') : column.getAfter('end')}px;z-index:2;` : ''}`;
  }
  function delegateId(row: T, rowId: string) {
    return typeof clickDelegate === 'function'
      ? clickDelegate(row)
      : (clickDelegate ??
          (rowHref || onrowclick ? `${id}-link-${encodeURIComponent(rowId)}` : undefined));
  }
  function delegateRow(event: MouseEvent, targetId: string | undefined) {
    delegateTableRow(event, targetId, loading);
  }
  let filterBar = $state<FilterBar>();
  function clearSearchAndFilters() {
    if (filterBar) filterBar.clear();
    else changeFilters({});
  }
  function changeFilters(next: typeof filterValues) {
    filterValues = next;
    setPage({ ...pagination, pageIndex: 0 });
    onfilterchange?.(next);
  }
  let paginationRoot: HTMLDivElement;
  onMount(() =>
    installTableShortcuts(paginationRoot, () => ({
      enabled: showPagination,
      loading,
      next: table.getCanNextPage(),
      previous: table.getCanPreviousPage(),
      onnext: () => table.nextPage(),
      onprevious: () => table.previousPage(),
    })),
  );
</script>

{#snippet scrollControls()}
  <nav class="scroll-helpers" aria-label="Table horizontal scrolling">
    <Button
      variant="tertiary"
      icon="chevron-left"
      accessibilityLabel="Scroll table left"
      interestFor={`${id}-scroll-left-tip`}
      disabled={!canScrollLeft}
      onclick={() => scrollHorizontally(-1)}
    />
    <Button
      variant="tertiary"
      icon="chevron-right"
      accessibilityLabel="Scroll table right"
      interestFor={`${id}-scroll-right-tip`}
      disabled={!canScrollRight}
      onclick={() => scrollHorizontally(1)}
    />
    <Tooltip id={`${id}-scroll-left-tip`}>Scroll Left</Tooltip>
    <Tooltip id={`${id}-scroll-right-tip`}>Scroll Right</Tooltip>
  </nav>
{/snippet}

{#snippet headerCells()}
  <tr
    >{#each table.getVisibleLeafColumns() as column}<th
        style={pinnedStyle(column)}
        class:pinned={!!column.getIsPinned()}
        class:fade-left={canScrollLeft &&
          column.getIsPinned() === 'start' &&
          column.getIsLastColumn('start')}
        class:fade-right={canScrollRight &&
          column.getIsPinned() === 'end' &&
          column.getIsFirstColumn('end')}
        aria-sort={column.getIsSorted()
          ? column.getIsSorted() === 'asc'
            ? 'ascending'
            : 'descending'
          : undefined}
        scope="col"
      >
        {#if column.id === '__select'}<Checkbox
            accessibilityLabel="Select all rows on this page"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            disabled={!rows.some((row) => row.getCanSelect()) || loading}
            onchange={(event) =>
              table.toggleAllPageRowsSelected((event.target as HTMLInputElement).checked)}
          />
        {:else if column.id === '__actions'}<span class="sr-only">{rowActionsLabel}</span>
        {:else}<button
            class="sort-heading"
            use:measureContent={column.id}
            type="button"
            disabled={!column.getCanSort()}
            onclick={column.getToggleSortingHandler()}
            >{columnOf(column.id)?.header}{#if column.getIsSorted()}<Icon
                type={column.getIsSorted() === 'asc' ? 'arrow-up' : 'arrow-down'}
                size="small"
              />{/if}</button
          >{/if}
      </th>{/each}</tr
  >
{/snippet}

<div
  {id}
  bind:this={paginationRoot}
  class="woopify-data-table"
  data-woopify-pagination={showPagination || undefined}
>
  {#if showFilterBar}<FilterBar
      bind:this={filterBar}
      fields={filters}
      values={filterValues}
      onchange={changeFilters}
      columns={configurableColumns}
      oncolumnschange={changeColumns}
      {viewOptions}
      {rowsPerPageOptions}
      {rowsPerPageLabel}
      rowsPerPage={pagination.pageSize}
      onrowsperpagechange={(pageSize) => setPage({ pageIndex: 0, pageSize })}
    />{/if}
  {@render toolbar?.()}
  {#if error}<Banner tone="critical">{error}</Banner>{/if}
  <div class="table-shell">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll wide tables.) -->
    <div
      class="table-scroll"
      class:empty={!rows.length}
      onscroll={horizontalScroll}
      bind:this={scrollRegion}
      bind:clientWidth={viewportWidth}
      role="region"
      aria-label={accessibilityLabel}
      tabindex={rows.length ? 0 : undefined}
    >
      <table
        aria-label={accessibilityLabel}
        aria-busy={loading}
        style:width={rows.length ? `${table.getTotalSize()}px` : '100%'}
      >
        {#if rows.length}
          <colgroup
            >{#each table.getVisibleLeafColumns() as column}<col
                style:width={`${column.getSize()}px`}
              />{/each}</colgroup
          >
        {/if}
        {#if rows.length}<thead
            bind:this={originalHead}
            aria-hidden={floating ? true : undefined}
            inert={floating}
            style:visibility={floating ? 'hidden' : undefined}>{@render headerCells()}</thead
          >{/if}

        <tbody class:loading>
          {#each rows as row (row.id)}
            {@const delegate = delegateId(row.original, row.id)}
            <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Keyboard users activate the original delegated link/button.) -->
            <tr
              class:selected={row.getIsSelected()}
              class:clickable={!!delegate && !loading}
              onclick={(event) => delegateRow(event, delegate)}
            >
              {#each row.getVisibleCells() as cell}
                {@const column = columnOf(cell.column.id)}
                <td
                  style={`${pinnedStyle(cell.column)}text-align:${column?.align ?? 'start'};`}
                  class:pinned={!!cell.column.getIsPinned()}
                  class:fade-left={canScrollLeft &&
                    cell.column.getIsPinned() === 'start' &&
                    cell.column.getIsLastColumn('start')}
                  class:fade-right={canScrollRight &&
                    cell.column.getIsPinned() === 'end' &&
                    cell.column.getIsFirstColumn('end')}
                >
                  {#if cell.column.id === '__select'}<Checkbox
                      accessibilityLabel={`Select row ${row.id}`}
                      checked={row.getIsSelected()}
                      disabled={loading || !row.getCanSelect()}
                      onchange={(event) =>
                        row.toggleSelected((event.target as HTMLInputElement).checked)}
                    />
                  {:else if cell.column.id === '__actions'}{#if rowActionsCell}<div
                        class="inline-row-actions"
                        use:measureActions
                      >
                        {@render rowActionsCell({ row: row.original })}
                      </div>{:else}<Button
                        icon="menu-horizontal"
                        variant="tertiary"
                        accessibilityLabel={`${rowActionsLabel}: ${row.id}`}
                        commandFor={`${id}-row-${encodeURIComponent(row.id)}`}
                      /><Menu
                        id={`${id}-row-${encodeURIComponent(row.id)}`}
                        align="end"
                        accessibilityLabel={`${rowActionsLabel}: ${row.id}`}
                        >{#each rowActions as action}<Button
                            icon={action.icon}
                            tone={action.tone ?? 'auto'}
                            disabled={typeof action.disabled === 'function'
                              ? action.disabled(row.original)
                              : action.disabled}
                            onclick={() => action.onClick(row.original)}>{action.label}</Button
                          >{/each}</Menu
                      >
                    {/if}{:else if column}
                    {@const value = cell.getValue()}
                    <div class="cell-content" use:measureContent={column.id}>
                      {#if column.cell}{@render column.cell({ row: row.original, value })}
                      {:else if column.badge}{@const badge = column.badge(
                          value,
                          row.original,
                        )}<Badge tone={badge.tone ?? 'auto'} icon={badge.icon}>{badge.label}</Badge>
                      {:else if column.id === columns[0]?.id && (rowHref || onrowclick)}<a
                          id={`${id}-link-${encodeURIComponent(row.id)}`}
                          class="row-link"
                          href={safeHref(rowHref?.(row.original) ?? '#')}
                          onclick={(event) => {
                            if (!rowHref) event.preventDefault();
                            onrowclick?.(row.original);
                          }}>{column.format?.(value, row.original) ?? String(value ?? '')}</a
                        >
                      {:else}<span
                          class="cell-text"
                          title={column.format?.(value, row.original) ?? String(value ?? '')}
                          >{column.format?.(value, row.original) ?? String(value ?? '')}</span
                        >{/if}
                    </div>
                  {/if}
                </td>
              {/each}
            </tr>{:else}<tr
              ><td colspan={1} class="empty-cell"
                ><div class="empty-visible">
                  <EmptyState heading={emptyHeading} graphicType="icon">
                    {#snippet graphic()}<Icon type={emptyIcon} color="subdued" />{/snippet}
                    {#snippet primaryAction()}
                      <Button onclick={clearSearchAndFilters}>{emptyActionLabel}</Button>
                    {/snippet}
                    {emptyDescription}
                  </EmptyState>
                </div></td
              ></tr
            >{/each}
        </tbody>
      </table>
    </div>
    {#if rows.length && hasHorizontalOverflow && !floating}<div class="header-scroll-controls">
        {@render scrollControls()}
      </div>{/if}
  </div>
  {#if rows.length && floating}
    <div
      class="floating-header"
      bind:this={floatingRegion}
      style:top={`${floatingTop}px`}
      style:left={`${floatingLeft}px`}
      style:width={`${floatingWidth}px`}
      onscroll={horizontalScroll}
    >
      <table
        aria-label={`${accessibilityLabel} column controls`}
        style:width={`${table.getTotalSize()}px`}
      >
        <colgroup
          >{#each table.getVisibleLeafColumns() as column}<col
              style:width={`${column.getSize()}px`}
            />{/each}</colgroup
        >
        <thead>{@render headerCells()}</thead>
      </table>
    </div>
  {/if}
  {#if rows.length && hasHorizontalOverflow && floating}<div
      class="floating-scroll-controls"
      style:top={`${floatingTop + 5}px`}
      style:left={`${floatingLeft + floatingWidth - 56}px`}
    >
      {@render scrollControls()}
    </div>{/if}
  {#if showPagination}
    <div class="pagination-dock">
      {#if showPagination}<nav class="pagination" aria-label="Table pagination">
          <Button
            variant="tertiary"
            icon="chevron-left"
            accessibilityLabel="Previous page"
            interestFor={`${id}-previous-tip`}
            disabled={!table.getCanPreviousPage() || loading}
            onclick={() => table.previousPage()}
          /><PageRange {start} end={Math.max(0, end)} /><Button
            variant="tertiary"
            icon="chevron-right"
            accessibilityLabel="Next page"
            interestFor={`${id}-next-tip`}
            disabled={!table.getCanNextPage() || loading}
            onclick={() => table.nextPage()}
          />
        </nav>
        <Tooltip id={`${id}-previous-tip`}>Previous page · J</Tooltip>
        <Tooltip id={`${id}-next-tip`}>Next page · K</Tooltip>{/if}
    </div>
  {/if}
</div>

<style>
  .woopify-data-table {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    position: relative;
    background: #fff;
    color: #101010;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .table-scroll {
    overflow-x: auto;
    overflow-y: hidden;
    position: relative;
    border-radius: 10px;
    overscroll-behavior-x: contain;
    overscroll-behavior-y: auto;
  }
  .table-scroll:focus-visible {
    outline: 2px solid #5083f0;
    outline-offset: -2px;
  }
  table {
    min-width: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0 1px;
    margin: 0;
    font: inherit;
  }
  .floating-header {
    position: fixed;
    z-index: 90;
    overflow: hidden;
    background: #fff;
    padding-block-start: 4px;
    box-sizing: border-box;
    border: 0;
    box-shadow: none;
  }
  .floating-header table {
    margin: 0;
  }
  thead {
    position: relative;
    z-index: 4;
  }
  th {
    --pinned-fade-color: #f7f7f7;
    background: #f7f7f7;
    color: #4a4a4a;
    font-weight: 500;
    text-align: start;
  }
  th,
  td {
    height: 32px;
    padding: 1px 8px;
    box-sizing: border-box;
    border: 0;
    vertical-align: middle;
  }
  td {
    background: #fff;
    background-clip: padding-box;
  }
  tbody tr + tr > td {
    border-block-start: 1px solid #f2f2f2;
  }
  tbody tr.selected > td,
  tbody tr.selected + tr > td {
    border-block-start-color: transparent;
  }
  th:first-child,
  td:first-child {
    padding-inline: 8px;
  }
  th:last-child,
  td:last-child {
    padding-inline: 8px;
  }
  td {
    overflow: hidden;
  }
  td.pinned {
    --pinned-fade-color: #fff;
    background: #fff;
  }
  tr.clickable:hover td,
  tr.selected td {
    --pinned-fade-color: #f2f2f2;
    background-color: #f2f2f2;
  }
  tr.clickable {
    cursor: pointer;
  }
  th:first-child,
  td:first-child {
    border-start-start-radius: 10px;
    border-end-start-radius: 10px;
  }
  th:last-child,
  td:last-child {
    border-start-end-radius: 10px;
    border-end-end-radius: 10px;
  }
  /* Opaque corner cutouts prevent scrolling cells bleeding behind pinned ends. */
  th.pinned:first-child,
  td.pinned:first-child {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    background-image:
      radial-gradient(circle at 100% 100%, transparent 9.5px, #fff 10px),
      radial-gradient(circle at 100% 0%, transparent 9.5px, #fff 10px);
    background-size: 10px 10px;
    background-position:
      left top,
      left bottom;
    background-repeat: no-repeat;
  }
  th.pinned:last-child,
  td.pinned:last-child {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
    background-image:
      radial-gradient(circle at 0% 100%, transparent 9.5px, #fff 10px),
      radial-gradient(circle at 0% 0%, transparent 9.5px, #fff 10px);
    background-size: 10px 10px;
    background-position:
      right top,
      right bottom;
    background-repeat: no-repeat;
  }
  th.fade-left,
  th.fade-right,
  td.fade-left,
  td.fade-right {
    overflow: visible;
  }
  .fade-left::after,
  .fade-right::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 18px;
    pointer-events: none;
  }
  .fade-left::after {
    right: -18px;
    background: linear-gradient(to right, var(--pinned-fade-color), transparent);
  }
  .fade-right::after {
    left: -18px;
    background: linear-gradient(to left, var(--pinned-fade-color), transparent);
  }
  .inline-row-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    inline-size: max-content;
    max-inline-size: none;
    margin-inline-start: auto;
  }
  :dir(rtl) .fade-left::after {
    right: auto;
    left: -18px;
    background: linear-gradient(to left, var(--pinned-fade-color), transparent);
  }
  :dir(rtl) .fade-right::after {
    left: auto;
    right: -18px;
    background: linear-gradient(to right, var(--pinned-fade-color), transparent);
  }
  :dir(rtl) th.pinned:first-child,
  :dir(rtl) td.pinned:first-child {
    background-image:
      radial-gradient(circle at 0% 100%, transparent 9.5px, #fff 10px),
      radial-gradient(circle at 0% 0%, transparent 9.5px, #fff 10px);
    background-position:
      right top,
      right bottom;
  }
  :dir(rtl) th.pinned:last-child,
  :dir(rtl) td.pinned:last-child {
    background-image:
      radial-gradient(circle at 100% 100%, transparent 9.5px, #fff 10px),
      radial-gradient(circle at 100% 0%, transparent 9.5px, #fff 10px);
    background-position:
      left top,
      left bottom;
  }
  .sort-heading {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 0;
    background: transparent;
    color: inherit;
    padding: 0;
    margin: 0;
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .woopify-data-table th .sort-heading:disabled,
  .floating-header th .sort-heading:disabled {
    cursor: default;
    color: #4a4a4a;
    -webkit-text-fill-color: #4a4a4a;
    opacity: 1;
    background: transparent;
    box-shadow: none;
  }
  .sort-heading:focus-visible {
    outline: 2px solid #5083f0;
    border-radius: 4px;
  }
  .cell-content {
    inline-size: max-content;
    max-inline-size: none;
    white-space: nowrap;
  }
  td[style*='text-align:end'] .cell-content {
    margin-inline-start: auto;
  }
  td[style*='text-align:center'] .cell-content {
    margin-inline: auto;
  }
  .cell-text {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .row-link {
    color: inherit;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
  }
  .row-link:hover {
    text-decoration: underline;
  }
  .empty-visible {
    inline-size: 100%;
    min-inline-size: 0;
  }
  .table-scroll.empty {
    overflow: clip;
  }
  .loading {
    opacity: 0.2;
  }
  .empty-cell {
    text-align: center;
    padding: 40px 24px;
  }
  .pagination-dock {
    position: sticky;
    bottom: 1rem;
    z-index: 5;
    align-self: stretch;
    inline-size: 100%;
    max-inline-size: 100%;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding: 4px 0 0;
    box-sizing: border-box;
    background: transparent;
    pointer-events: none;
  }
  .table-shell {
    position: relative;
    min-width: 0;
  }
  .header-scroll-controls {
    position: absolute;
    top: 1px;
    right: 0;
    z-index: 6;
  }
  .floating-scroll-controls {
    position: fixed;
    z-index: 91;
  }
  .scroll-helpers {
    display: flex;
    align-items: center;
    width: 56px;
    height: 32px;
    background: #f7f7f7;
    border-start-end-radius: 10px;
  }
  .scroll-helpers :global(.woopify-button) {
    width: 28px;
    height: 28px;
    padding: 4px;
  }
  .scroll-helpers :global(.woopify-button .icon svg) {
    width: 16px;
    height: 16px;
    inline-size: 16px;
    block-size: 16px;
  }
  .pagination {
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    border-radius: 999px;
    padding: 4px;
    box-shadow:
      0 0 0 1px #00000014,
      0 2px 8px #0000000a;
    background: #fff;
  }
  .pagination :global(.woopify-button) {
    width: 28px;
    height: 28px;
    padding: 4px;
  }
  .pagination :global(.woopify-button .icon svg) {
    width: 16px;
    height: 16px;
    inline-size: 16px;
    block-size: 16px;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
