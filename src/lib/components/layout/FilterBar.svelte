<script module lang="ts">
  export { splitValues } from './filter-bar-types';
  export type {
    FilterOption,
    OptionsField,
    ValuesField,
    DateRangeField,
    DateFieldFilter,
    FilterField,
    FilterValues,
    FilterBarProps,
  } from './filter-bar-types';
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import type { FilterBarProps, FilterField, FilterValues, ValuesField } from './filter-bar-types';
  import { filterSearchScore } from './filter-search';
  import { filterSuggestions, type FilterSuggestion } from './filter-suggestions';
  import { splitValues } from './filter-bar-types';
  import Popover from '../overlays/Popover.svelte';
  import Button from '../actions/Button.svelte';
  import FilterBarViewOptions from './FilterBarViewOptions.svelte';
  import Checkbox from '../forms/Checkbox.svelte';
  import TextField from '../forms/TextField.svelte';
  import DatePicker from '../forms/DatePicker.svelte';
  import Chip from '../content/Chip.svelte';
  import Icon from '../content/Icon.svelte';
  const uid = $props.id();
  let {
    id = uid,
    fields,
    values = $bindable({}),
    onchange,
    onclear,
    label = 'Search and filter',
    placeholder = 'Search and filter',
    placeholderMore = 'Add filter…',
    shortcut = true,
    clearable = true,
    scopeOptions = [{ value: 'all', label: 'All' }],
    scope = $bindable('all'),
    scopeLabel = 'Filter scope',
    onscopechange,
    onscopeaction,
    viewLabel = 'Toggle view options',
    viewOptions = false,
    columns = $bindable([]),
    oncolumnschange,
    sortOptions = [],
    sortBy = $bindable(''),
    onsortchange,
    viewToggles = $bindable([]),
    onviewtogglechange,
    columnsLabel = 'Columns',
    sortLabel = 'Sort by',
    onviewchange,
    leading,
    actions,
    formatValue,
  }: FilterBarProps = $props();
  let scopeOpen = $state(false);
  let scopeMenu: HTMLDivElement;
  let viewExpanded = $state(false);
  $effect(() => {
    if ((!columns.length || !viewOptions) && viewExpanded) {
      viewExpanded = false;
      onviewchange?.(false);
    }
  });
  let input: HTMLInputElement;
  let chipContainer: HTMLDivElement;
  let editor: HTMLDivElement;
  let text = $state(''),
    pickerOpen = $state(false),
    highlighted = $state(0);
  let editing = $state<string | null>(null),
    pending = $state<string | null>(null);
  let editorQuery = $state(''),
    draft = $state(''),
    period = $state('');
  // svelte-ignore state_referenced_locally
  let editorAnchor = $state(`${id}-input`);
  const fieldOf = (key: string) => fields.find((f) => f.key === key);
  const summarize = (list: string[]) =>
    list.length > 2 ? `${list[0]} +${list.length - 1}` : list.join(', ');
  function summary(field: FilterField, list: string[]) {
    if (formatValue) return formatValue(field, list);
    if (field.type === 'options')
      return summarize(list.map((v) => field.options.find((o) => o.value === v)?.label ?? v));
    if (field.type === 'dateRange' || field.type === 'date')
      return list
        .map((iso) => {
          const date = new Date(`${iso}T12:00:00`);
          return Number.isNaN(+date)
            ? iso
            : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        })
        .join(' – ');
    return summarize(list);
  }
  const applied = $derived(
    Object.entries(values)
      .filter(([key, list]) => list?.length && fieldOf(key))
      .map(([key, list]) => ({ key, text: summary(fieldOf(key)!, list) })),
  );
  const chips = $derived(
    pending && !applied.some((c) => c.key === pending)
      ? [...applied, { key: pending, text: '' }]
      : applied,
  );
  const editingField = $derived(editing ? fieldOf(editing) : undefined);
  const optionItems = $derived(
    editingField?.type === 'options'
      ? editingField.options.filter((o) =>
          [o.label, o.value, ...(o.keywords ?? [])].some((s) =>
            Number.isFinite(filterSearchScore(s, editorQuery)),
          ),
        )
      : [],
  );
  const pickerItems = $derived.by<FilterSuggestion[]>(() => {
    const raw = text.trim(),
      query = raw.toLocaleLowerCase();
    const availableFields = fields.filter(
      (field) => !values[field.key]?.length && pending !== field.key,
    );
    const list = availableFields
      .filter((f) => Number.isFinite(filterSearchScore(f.label, query)))
      .sort((a, b) => filterSearchScore(a.label, query) - filterSearchScore(b.label, query))
      .map((f) => ({
        key: f.key,
        label: f.label,
        search: false,
        list: [] as string[],
        kind: 'field' as const,
      }));
    if (!raw) return list;
    const search = availableFields
      .filter((f): f is ValuesField => f.type === 'values')
      .sort((a, b) => Number(!!b.match?.(raw)) - Number(!!a.match?.(raw)))
      .map((f) => ({
        key: f.key,
        label: `${f.label}: ${raw}`,
        search: true,
        kind: 'search' as const,
        list: splitValues(raw, f.spaced),
      }));
    return [...filterSuggestions(availableFields, raw), ...list, ...search];
  });
  $effect(() => {
    void pickerItems;
    highlighted = 0;
  });
  $effect(() => {
    if (editing && !fieldOf(editing)) closeEditor();
  });
  $effect(() => {
    if (pending && values[pending]?.length) pending = null;
  });
  $effect(() => {
    if (!shortcut) return;
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        event.defaultPrevented ||
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        (target instanceof Element &&
          target.closest(
            'input,textarea,select,[contenteditable]:not([contenteditable="false"]),dialog[open]',
          ))
      )
        return;
      event.preventDefault();
      input.focus();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  export function clear() {
    values = {};
    text = '';
    editing = null;
    pending = null;
    pickerOpen = false;
    editorQuery = '';
    draft = '';
    onchange?.(values, null);
    onclear?.();
    input?.focus();
  }
  function commit(key: string, list: string[]) {
    const next: FilterValues = {};
    let placed = false;
    for (const [k, v] of Object.entries(values)) {
      if (k === key) {
        placed = true;
        if (list.length) next[k] = list;
      } else if (v?.length) next[k] = v;
    }
    if (!placed && list.length) next[key] = list;
    values = next;
    onchange?.(values, key);
  }
  function add(key: string, list: string[]) {
    const merged = [...(values[key] ?? [])];
    for (const v of list)
      if (!merged.some((m) => m.toLocaleLowerCase() === v.toLocaleLowerCase())) merged.push(v);
    if (merged.length !== (values[key]?.length ?? 0)) commit(key, merged);
  }
  function remove(key: string) {
    if (values[key]?.length) commit(key, []);
    if (editing === key) closeEditor();
  }
  function focusChip(index: number) {
    const buttons = chipContainer?.querySelectorAll<HTMLButtonElement>('[data-filter-chip]');
    if (!buttons?.length || index >= buttons.length) input.focus();
    else buttons[Math.max(0, index)].focus();
  }
  async function closeEditor(refocus = false) {
    editing = null;
    pending = null;
    await tick();
    if (refocus) input.focus();
  }
  async function openEditor(key: string) {
    pickerOpen = false;
    editorQuery = '';
    draft = '';
    period = (values[key] ?? []).join('--');
    if (!values[key]?.length) pending = key;
    editing = key;
    await tick();
    editorAnchor = `${id}-chip-${fields.findIndex((f) => f.key === key)}`;
    await tick();
    editor?.querySelector<HTMLElement>('input:not([type=hidden]),button:not(:disabled)')?.focus();
  }
  function pick(index: number) {
    const item = pickerItems[index];
    if (!item) return;
    text = '';
    if (item.search) {
      if (item.kind === 'date') commit(item.key, item.list);
      else add(item.key, item.list);
      pickerOpen = false;
      input.focus();
    } else void openEditor(item.key);
  }
  function inputKey(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!pickerOpen) pickerOpen = true;
      else if (pickerItems.length)
        highlighted =
          (highlighted + (event.key === 'ArrowDown' ? 1 : -1) + pickerItems.length) %
          pickerItems.length;
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (pickerOpen) pick(highlighted);
      else pickerOpen = true;
    } else if (event.key === 'Tab') {
      if (pickerOpen && text.trim() && !event.shiftKey) {
        event.preventDefault();
        pick(highlighted);
      } else pickerOpen = false;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (pickerOpen) pickerOpen = false;
      else if (text) text = '';
      else input.blur();
    } else if (
      (event.key === 'Backspace' && !text) ||
      (event.key === 'ArrowLeft' && input.selectionStart === 0 && input.selectionEnd === 0)
    ) {
      if (chips.length) {
        event.preventDefault();
        pickerOpen = false;
        focusChip(chips.length - 1);
      }
    }
  }
  function chipKey(event: KeyboardEvent, index: number, key: string) {
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'Escape',
        'ArrowDown',
        'Enter',
        'Backspace',
        'Delete',
      ].includes(event.key)
    )
      event.preventDefault();
    if (event.key === 'ArrowLeft') focusChip(index - 1);
    else if (event.key === 'ArrowRight') focusChip(index + 1);
    else if (event.key === 'Home') focusChip(0);
    else if (event.key === 'End') focusChip(chips.length - 1);
    else if (event.key === 'Escape') input.focus();
    else if (event.key === 'ArrowDown' || event.key === 'Enter') void openEditor(key);
    else if (event.key === 'Backspace' || event.key === 'Delete') {
      remove(key);
      void tick().then(() => focusChip(event.key === 'Backspace' ? index - 1 : index));
    }
  }
  function valuesKey(event: KeyboardEvent, field: ValuesField) {
    if (event.isComposing) return;
    if (
      (event.key === 'Enter' || event.key === ',' || (!field.spaced && event.key === ' ')) &&
      draft.trim()
    ) {
      event.preventDefault();
      add(field.key, splitValues(draft, field.spaced));
      draft = '';
    } else if (event.key === 'Enter') {
      event.preventDefault();
      void closeEditor(true);
    } else if (event.key === 'Backspace' && !draft) {
      event.preventDefault();
      commit(field.key, (values[field.key] ?? []).slice(0, -1));
    }
  }
  function scopeItems() {
    return Array.from(
      scopeMenu?.querySelectorAll<HTMLButtonElement>('.scope-option:not(:disabled)') ?? [],
    );
  }
  function scopeTrigger() {
    return document.getElementById(`${id}-scope-trigger`);
  }
  async function scopeTriggerKey(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      scopeOpen = true;
      await tick();
      await tick();
      const items = scopeItems();
      (event.key === 'ArrowDown' ? items[0] : items.at(-1))?.focus();
    } else if (event.key === 'Escape' && scopeOpen) {
      event.preventDefault();
      event.stopPropagation();
      scopeOpen = false;
    }
  }
  function scopeMenuKey(event: KeyboardEvent) {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const items = scopeItems();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? items.length - 1
            : index < 0
              ? event.key === 'ArrowDown'
                ? 0
                : items.length - 1
              : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      scopeOpen = false;
      scopeTrigger()?.focus();
    } else if (event.key === 'Tab') {
      // Close only when focus actually leaves; keep optional per-view actions tabbable.
      setTimeout(() => {
        if (!scopeMenu?.contains(document.activeElement)) scopeOpen = false;
      }, 0);
    }
  }
</script>

<div {id} class="filter-bar">
  <div class="bar" role="search" aria-label={label}>
    <div class="scope-control">
      {#if leading}{@render leading()}{:else}
        <!-- svelte-ignore a11y_no_static_element_interactions (Delegates arrow keys from the library Button.) -->
        <span class="scope-button" class:open={scopeOpen} onkeydown={scopeTriggerKey}>
          <Button
            id={`${id}-scope-trigger`}
            variant="tertiary"
            accessibilityLabel={scopeLabel}
            onclick={() => (scopeOpen = !scopeOpen)}
            >{scopeOptions.find((option) => option.value === scope)?.label ?? scope}<Icon
              type="select"
            /></Button
          >
        </span>
      {/if}
    </div>
    <span class="filter-search-icon">
      <Button
        variant="tertiary"
        icon="search"
        accessibilityLabel={label}
        onclick={() => input.focus()}
      />
    </span>
    <div class="chips" bind:this={chipContainer} role="group" aria-label="Active filters">
      {#each chips as chip, index (chip.key)}
        <span class="filter-chip" class:editing={editing === chip.key}>
          <button
            id={`${id}-chip-${fields.findIndex((f) => f.key === chip.key)}`}
            type="button"
            class="chip-edit"
            data-filter-chip
            aria-haspopup="dialog"
            aria-expanded={editing === chip.key}
            aria-label={`${fieldOf(chip.key)?.label}: ${chip.text || 'not set'}`}
            onclick={() => (editing === chip.key ? closeEditor(true) : openEditor(chip.key))}
            onkeydown={(e) => chipKey(e, index, chip.key)}
            ><span class="chip-label">{fieldOf(chip.key)?.label}</span><span class="chip-value"
              >{chip.text || '…'}</span
            ></button
          >
          <Button
            variant="tertiary"
            icon="x"
            accessibilityLabel={`Remove ${fieldOf(chip.key)?.label} filter`}
            onclick={() => {
              remove(chip.key);
              input.focus();
            }}
          />
        </span>
      {/each}
      {#if editing}<span class="add-filter"
          ><Button
            variant="tertiary"
            icon="plus-circle"
            accessibilityLabel="Add another filter"
            onclick={() => {
              editing = null;
              pending = null;
              pickerOpen = true;
              input.focus();
            }}
          /></span
        >{/if}
      <input
        bind:this={input}
        id={`${id}-input`}
        class="woopify-filter-input"
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-keyshortcuts={shortcut ? '/' : undefined}
        aria-controls={`${id}-picker`}
        aria-expanded={pickerOpen}
        aria-activedescendant={pickerOpen && pickerItems[highlighted]
          ? `${id}-pick-${highlighted}`
          : undefined}
        autocomplete="off"
        placeholder={chips.length ? placeholderMore : placeholder}
        bind:value={text}
        oninput={() => {
          pickerOpen = true;
          editing = null;
          pending = null;
        }}
        onclick={() => {
          pickerOpen = true;
          editing = null;
          pending = null;
        }}
        onkeydown={inputKey}
      />
    </div>
    <div class="actions">
      {#if clearable && (applied.length || text)}<Button
          variant="tertiary"
          icon="x-circle"
          accessibilityLabel="Clear all filters"
          onclick={clear}
        />{/if}{#if actions}{@render actions()}{:else if viewOptions && columns.length}<Button
          variant="tertiary"
          id={`${id}-view-trigger`}
          icon="layout-columns3"
          accessibilityLabel={viewLabel}
          onclick={() => {
            viewExpanded = !viewExpanded;
            onviewchange?.(viewExpanded);
          }}
        />{/if}
    </div>
  </div>
  <Popover
    anchor={`${id}-scope-trigger`}
    bind:open={scopeOpen}
    inlineSize="188px"
    accessibilityLabel={scopeLabel}
  >
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions (Keyboard navigation between native view buttons.) -->
    <div
      bind:this={scopeMenu}
      class="scope-menu"
      id={`${id}-scopes`}
      role="group"
      aria-label={scopeLabel}
      onkeydown={scopeMenuKey}
    >
      {#each scopeOptions as option}<div class="scope-row" class:selected={scope === option.value}>
          <button
            type="button"
            class="scope-option"
            disabled={option.disabled}
            aria-pressed={scope === option.value}
            onclick={() => {
              scope = option.value;
              onscopechange?.(scope);
              scopeOpen = false;
              document.getElementById(`${id}-scope-trigger`)?.focus();
            }}
            ><span class="scope-check"
              >{#if scope === option.value}<Icon type="check" />{/if}</span
            ><span>{option.label}</span></button
          >
          {#if onscopeaction && scope === option.value}<Button
              variant="tertiary"
              icon="menu-horizontal"
              accessibilityLabel={`Actions for ${option.label}`}
              onclick={() => onscopeaction?.(option.value)}
            />{/if}
        </div>{/each}
    </div>
  </Popover>
  <Popover
    anchor={`${id}-view-trigger`}
    open={viewOptions && columns.length > 0 && viewExpanded}
    onhide={() => {
      viewExpanded = false;
      onviewchange?.(false);
    }}
    align="end"
    inlineSize="280px"
    accessibilityLabel={viewLabel}
  >
    <FilterBarViewOptions
      {columns}
      {sortOptions}
      {sortBy}
      toggles={viewToggles}
      {columnsLabel}
      {sortLabel}
      oncolumnschange={(next) => {
        columns = next;
        oncolumnschange?.(next);
      }}
      onsortchange={(next) => {
        sortBy = next;
        onsortchange?.(next);
      }}
      ontogglechange={(key, checked) => {
        viewToggles = viewToggles.map((toggle) =>
          toggle.key === key ? { ...toggle, checked } : toggle,
        );
        onviewtogglechange?.(key, checked);
      }}
    />
  </Popover>
  <Popover
    anchor={`${id}-input`}
    open={pickerOpen}
    onhide={() => (pickerOpen = false)}
    inlineSize="288px"
  >
    <div class="picker-list" id={`${id}-picker`} role="listbox" aria-label="Filters">
      {#each pickerItems as item, index}
        {#if index === 0 || (pickerItems[index - 1].kind === 'option' || pickerItems[index - 1].kind === 'date' ? 'suggestion' : pickerItems[index - 1].kind) !== (item.kind === 'option' || item.kind === 'date' ? 'suggestion' : item.kind)}<p
            class="group-label"
            role="presentation"
          >
            {item.kind === 'option' || item.kind === 'date'
              ? 'Suggestions'
              : item.search
                ? 'Search by'
                : 'Filters'}
          </p>{/if}
        <!-- svelte-ignore a11y_click_events_have_key_events (Active descendant keyboard handling belongs to the bar input.) -->
        <div
          id={`${id}-pick-${index}`}
          role="option"
          tabindex="-1"
          aria-selected={highlighted === index}
          class:active={highlighted === index}
          onpointerdown={(e) => e.preventDefault()}
          onpointermove={() => (highlighted = index)}
          onclick={() => pick(index)}
        >
          {item.label}
        </div>
      {:else}<p class="empty">No filters found.</p>{/each}
    </div>
    <p class="hints" aria-hidden="true">↑↓ move · Enter select · Esc close</p>
  </Popover>
  <Popover
    anchor={editorAnchor}
    open={!!editingField}
    onhide={() => {
      editing = null;
      pending = null;
    }}
    inlineSize={editingField?.type === 'dateRange' || editingField?.type === 'date'
      ? '344px'
      : '288px'}
  >
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions (Escape and arrow keys support editor controls.) -->
    <div
      bind:this={editor}
      class="editor"
      role="dialog"
      tabindex="-1"
      aria-label={`${editingField?.label ?? ''} filter`}
      onkeydown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          void closeEditor(true);
        }
      }}
    >
      {#if editingField?.type === 'options'}
        {@const field = editingField}
        {#if field.searchable ?? field.options.length > 6}<TextField
            accessibilityLabel={`Search ${field.label}`}
            placeholder={`Search ${field.label}`}
            bind:value={editorQuery}
          />{/if}
        <div
          class="checkboxes"
          role="group"
          aria-label={field.label}
          onkeydown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              const inputs = Array.from(
                editor.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
              );
              const index = inputs.indexOf(document.activeElement as HTMLInputElement);
              event.preventDefault();
              inputs[
                (index + (event.key === 'ArrowDown' ? 1 : -1) + inputs.length) % inputs.length
              ]?.focus();
            } else if (
              event.key === 'Enter' &&
              event.target instanceof HTMLInputElement &&
              event.target.type === 'checkbox'
            ) {
              event.preventDefault();
              event.target.click();
            }
          }}
        >
          {#each optionItems as option}<Checkbox
              label={option.label}
              checked={(values[field.key] ?? []).includes(option.value)}
              onchange={() => {
                const list = values[field.key] ?? [];
                commit(
                  field.key,
                  list.includes(option.value)
                    ? list.filter((v) => v !== option.value)
                    : [...list, option.value],
                );
              }}
            />{:else}<p class="empty">No match.</p>{/each}
        </div>
      {:else if editingField?.type === 'values'}
        {@const field = editingField}
        <div class="value-pills">
          {#each values[field.key] ?? [] as value}<Chip
              removable
              accessibilityLabel={value}
              onremove={() =>
                commit(
                  field.key,
                  (values[field.key] ?? []).filter((v) => v !== value),
                )}>{value}</Chip
            >{/each}
        </div>
        <div
          role="group"
          aria-label={`${field.label} values`}
          onkeydown={(e) => valuesKey(e, field)}
          onpaste={(event) => {
            const raw = event.clipboardData?.getData('text') ?? '';
            if (splitValues(raw, field.spaced).length > 1) {
              event.preventDefault();
              add(field.key, splitValues(`${draft}\n${raw}`, field.spaced));
              draft = '';
            }
          }}
        >
          <TextField
            accessibilityLabel={`Add ${field.label}`}
            placeholder={`Enter ${field.label}`}
            bind:value={draft}
          />
        </div>
        <p class="hints">
          {field.spaced ? 'Enter or comma' : 'Enter, space or comma'} to add. Paste a list to add many.
        </p>
      {:else if editingField?.type === 'dateRange' || editingField?.type === 'date'}
        {@const field = editingField}
        <DatePicker
          type={field.type === 'date' ? 'single' : 'range'}
          accessibilityLabel={`${field.label} date range`}
          bind:value={period}
          allow={field.allow ?? ''}
          onchange={() => {
            if (field.type === 'date') {
              commit(field.key, [period]);
              void closeEditor(true);
              return;
            }
            const [start, end] = period.split('--');
            if (start && end) {
              commit(field.key, [start, end]);
              void closeEditor(true);
            }
          }}
        />
      {/if}
    </div>
  </Popover>
</div>

<style>
  .filter-bar {
    --filter-chip-tint: color-mix(in oklab, var(--woopify-primary, #101010) 12%, transparent);
    --filter-chip-ink: color-mix(in oklab, var(--woopify-primary, #101010) 45%, black);
    --filter-focus: var(--woopify-primary, #101010);
    width: 100%;
    min-width: 0;
    color: #303030;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 4px 8px;
    box-sizing: border-box;
    border-radius: 12px;
    background: #fff;
    box-shadow:
      0 0 2px rgba(0, 0, 0, 0.23),
      0 3px 24px rgba(0, 0, 0, 0.06);
  }
  .bar:focus-within {
    outline: 1px solid var(--filter-focus);
    outline-offset: 1px;
  }
  @supports (color: oklch(from black l c h / 0.1)) {
    .filter-bar {
      /* Dark primaries need less opacity; lighter colors need more visible tint. */
      --filter-chip-tint: oklch(
        from var(--woopify-primary, #101010) l c h / clamp(0.08, calc(0.08 + l * 0.18), 0.24)
      );
    }
  }
  .scope-control {
    flex: none;
    min-width: 0;
  }
  .scope-button {
    display: inline-flex;
  }
  .scope-control
    .scope-button
    :global(.woopify-button[data-variant='tertiary']:has(.label > span:only-child svg)) {
    min-height: 28px;
    padding: 4px 8px;
    border: 0;
    box-shadow: none;
    background: var(--filter-scope-background, transparent);
    font-size: 13px;
    line-height: 20px;
    color: #101010;
    white-space: nowrap;
  }
  .scope-button :global(.woopify-button .label > span) {
    inline-size: 16px;
    block-size: 16px;
  }
  .scope-button :global(.woopify-button .label) {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .scope-button:hover,
  .scope-button:focus-within,
  .scope-button.open {
    --filter-scope-background: #dedede;
  }
  .scope-option:focus-visible {
    outline: 2px solid var(--filter-focus);
    outline-offset: -2px;
  }
  .scope-menu {
    padding: 4px;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .scope-row {
    display: flex;
    align-items: center;
    border-radius: 10px;
  }
  .scope-row:hover {
    background: #ebebeb;
  }
  .scope-option {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: 28px;
    padding: 4px;
    border: 0;
    background: transparent;
    color: #101010;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .scope-option:disabled {
    color: #a6a6a6;
    cursor: default;
  }
  .scope-row.selected .scope-option {
    font-weight: 600;
  }
  .scope-check {
    display: flex;
    flex: none;
    width: 20px;
    height: 20px;
  }
  .actions :global(.woopify-button),
  .add-filter :global(.woopify-button) {
    color: #616161;
  }
  .filter-search-icon {
    display: inline-flex;
    flex: none;
    inline-size: 28px;
    block-size: 28px;
  }
  .filter-search-icon :global(.woopify-button) {
    color: #616161;
  }
  .actions :global(.woopify-button .icon svg),
  .add-filter :global(.woopify-button .icon svg),
  .filter-search-icon :global(svg) {
    width: 20px;
    height: 20px;
    inline-size: 20px;
    block-size: 20px;
  }
  .add-filter {
    display: inline-flex;
    flex: none;
  }
  .chips {
    display: flex;
    flex: 1 1 0%;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .bar input.woopify-filter-input[type='text'],
  .bar input.woopify-filter-input[type='text']:focus {
    appearance: none;
    flex: 1 1 96px;
    width: 96px;
    min-width: min(96px, 100%);
    min-height: 0;
    height: 28px;
    margin: 0;
    padding: 0 4px;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    box-shadow: none;
    outline: none;
    font: inherit;
  }
  .filter-chip {
    display: inline-flex;
    align-items: center;
    height: 22px;
    min-width: 0;
    max-width: min(360px, 100%);
    border-radius: 6px;
    background: var(--filter-chip-tint);
  }
  .filter-chip.editing,
  .filter-chip:focus-within {
    outline: 2px solid var(--filter-focus);
    outline-offset: 1px;
  }
  .filter-bar .filter-chip > button.chip-edit:focus,
  .filter-chip :global(.woopify-button:focus-visible) {
    outline: none;
    box-shadow: none;
  }
  .chip-edit {
    appearance: none;
    display: flex;
    align-items: stretch;
    min-width: 0;
    height: 22px;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    font: 13px/22px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    cursor: pointer;
  }
  .chip-label {
    padding: 0 6px;
    border-radius: 6px 0 0 6px;
    background: #f1f1f1;
    color: #303030;
    white-space: nowrap;
  }
  .chip-value {
    padding: 0 6px;
    color: var(--filter-chip-ink);
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .filter-chip :global(.woopify-button[data-icon-only]) {
    width: 22px;
    height: 22px;
    min-width: 22px !important;
    min-height: 22px;
    padding: 3px;
    color: var(--filter-chip-ink);
    background: transparent;
  }
  .filter-chip :global(.woopify-button svg) {
    width: 12px;
    height: 12px;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
  }
  .picker-list {
    max-height: 300px;
    overflow-y: auto;
    padding: 6px;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .picker-list [role='option'] {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
    color: #303030;
  }
  .picker-list .active {
    background: #f1f1f1;
  }
  .group-label {
    margin: 0;
    padding: 6px 8px 2px;
    font-size: 12px;
    font-weight: 600;
    color: #616161;
  }
  .hints {
    margin: 0;
    padding: 8px;
    font: 11px/17px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    color: #616161;
  }
  .empty {
    padding: 8px;
    color: #8a8a8a;
  }
  .editor {
    display: grid;
    gap: 8px;
    padding: 12px;
    min-width: 0;
    outline: none;
  }
  .checkboxes {
    max-height: 260px;
    overflow-y: auto;
  }
  .value-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  @media (max-width: 400px) {
    .bar {
      flex-wrap: wrap;
    }
  }
</style>
