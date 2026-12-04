<script module lang="ts">
  export interface ComboboxOption {
    value: string;
    label: string;
    disabled?: boolean;
  }
</script>

<script lang="ts" generics="T extends ComboboxOption">
  import { tick, onMount, untrack, type Snippet } from 'svelte';
  let {
    options = [],
    value = $bindable(''),
    open = $bindable(false),
    query = $bindable(''),
    disabled = false,
    filter = true,
    loading = false,
    name,
    label = 'Select option',
    labelledBy,
    describedBy,
    invalid = false,
    required = false,
    placeholder = 'Search',
    emptyText = 'No results found',
    status = '',
    onChoose,
    onSearch,
    onOpenChange,
    trigger,
    option,
    empty,
    footer,
    classes = {},
  }: {
    options?: T[];
    value?: string;
    open?: boolean;
    query?: string;
    disabled?: boolean;
    filter?: boolean;
    loading?: boolean;
    name?: string;
    label?: string;
    labelledBy?: string;
    describedBy?: string;
    invalid?: boolean;
    required?: boolean;
    placeholder?: string;
    emptyText?: string;
    status?: string;
    onChoose?: (value: string, reselected: boolean) => void;
    onSearch?: (query: string) => void;
    onOpenChange?: (open: boolean) => void;
    trigger?: Snippet<[{ selected: T | undefined; open: boolean }]>;
    option?: Snippet<[{ option: T; selected: boolean; active: boolean }]>;
    empty?: Snippet;
    footer?: Snippet;
    classes?: {
      root?: string;
      trigger?: string;
      content?: string;
      input?: string;
      listbox?: string;
      option?: string;
      empty?: string;
      status?: string;
    };
  } = $props();
  const id = $props.id();
  const initial = untrack(() => value);
  let anchor: HTMLButtonElement;
  let panel = $state<HTMLDivElement>();
  let input = $state<HTMLInputElement>();
  let active = $state('');
  let position = $state('');
  const selected = $derived(options.find((item) => item.value === value));
  const shown = $derived(
    options.filter(
      (item) =>
        item.value !== '' &&
        (!filter || !query || item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase())),
    ),
  );
  const available = $derived(shown.filter((item) => !item.disabled));
  const activeId = $derived(
    shown.some((item) => item.value === active && !item.disabled)
      ? `${id}-option-${shown.findIndex((item) => item.value === active)}`
      : undefined,
  );
  function changeOpen(next: boolean, restore = false) {
    if (disabled && next) return;
    open = next;
    if (!next) {
      query = '';
      active = '';
      onSearch?.('');
    }
    onOpenChange?.(next);
    if (restore) void tick().then(() => anchor?.focus({ preventScroll: true }));
  }
  function choose(item: T) {
    if (disabled || item.disabled || !open) return;
    const same = item.value === value;
    value = item.value;
    changeOpen(false, true);
    onChoose?.(value, same);
  }
  function move(direction: number) {
    const index = available.findIndex((item) => item.value === active);
    const next =
      index < 0
        ? direction > 0
          ? 0
          : available.length - 1
        : (index + direction + available.length) % available.length;
    active = available[next]?.value ?? '';
    void tick().then(() => {
      if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' });
    });
  }
  function keydown(event: KeyboardEvent) {
    if (event.isComposing || event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if ((event.key === 'Home' || event.key === 'End') && event.ctrlKey) {
      event.preventDefault();
      active = (event.key === 'Home' ? available[0] : available.at(-1))?.value ?? '';
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = available.find((item) => item.value === active);
      if (item) choose(item);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      changeOpen(false, true);
    } else if (event.key === 'Tab') {
      // The panel is portalled: resume the host form's tab sequence at its trigger.
      anchor.focus({ preventScroll: true });
      changeOpen(false);
      if (event.shiftKey) event.preventDefault();
    }
  }
  function locate() {
    if (!anchor || !panel) return;
    const rect = anchor.getBoundingClientRect();
    if (
      !anchor.isConnected ||
      !rect.width ||
      !rect.height ||
      rect.bottom <= 0 ||
      rect.top >= window.innerHeight
    ) {
      changeOpen(false);
      return;
    }
    const below = window.innerHeight - rect.bottom - 8;
    const above = rect.top - 8;
    const up = below < Math.min(panel.scrollHeight, 240) && above > below;
    const width = Math.min(rect.width, Math.max(0, window.innerWidth - 16));
    position = `position:fixed;inset:auto;margin:0;box-sizing:border-box;left:${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px;width:${width}px;${up ? `bottom:${window.innerHeight - rect.top}px` : `top:${rect.bottom}px`};max-height:${Math.max(0, up ? above : below)}px;overflow:auto;z-index:1000;`;
  }
  function portal(node: HTMLElement) {
    document.body.append(node);
    if ('showPopover' in node) {
      node.setAttribute('popover', 'manual');
      (node as HTMLElement & { showPopover(): void }).showPopover();
    }
    return {
      destroy() {
        node.remove();
      },
    };
  }
  $effect(() => {
    if (!open || disabled) {
      if (open && disabled) untrack(() => changeOpen(false));
      return;
    }
    // Track options/query so async results preserve a valid active descendant.
    const items = available;
    untrack(() => {
      if (!items.some((item) => item.value === active))
        active = items.find((item) => item.value === value)?.value ?? items[0]?.value ?? '';
    });
  });
  $effect(() => {
    if (!open || disabled) return;
    let alive = true;
    void tick().then(() => {
      if (!alive) return;
      locate();
      input?.focus({ preventScroll: true });
    });
    const outside = (event: PointerEvent) => {
      const path = event.composedPath();
      if (!path.includes(anchor) && (!panel || !path.includes(panel))) changeOpen(false);
    };
    const focusOutside = (event: FocusEvent) => {
      const path = event.composedPath();
      if (!path.includes(anchor) && (!panel || !path.includes(panel))) changeOpen(false);
    };
    const resize = () => locate();
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', focusOutside);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', resize, true);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(resize);
    untrack(() => {
      observer?.observe(anchor);
      if (panel) observer?.observe(panel);
    });
    return () => {
      alive = false;
      observer?.disconnect();
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', focusOutside);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', resize, true);
    };
  });
  onMount(() => {
    let alive = true;
    const form = anchor.closest('form');
    const reset = (event: Event) =>
      queueMicrotask(() => {
        if (alive && !event.defaultPrevented) {
          value = initial;
          changeOpen(false);
        }
      });
    form?.addEventListener('reset', reset);
    return () => {
      alive = false;
      form?.removeEventListener('reset', reset);
    };
  });
</script>

<div class={classes.root} data-open={open} data-disabled={disabled}>
  <button
    bind:this={anchor}
    type="button"
    class={classes.trigger}
    {disabled}
    aria-haspopup="dialog"
    aria-expanded={open}
    aria-controls={open ? `${id}-panel` : undefined}
    aria-label={labelledBy ? undefined : label}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    onclick={() => changeOpen(!open)}
    onkeydown={(event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        changeOpen(true);
      }
    }}
  >
    {#if trigger}{@render trigger({ selected, open })}{:else}{selected?.label ?? label}{/if}
  </button>
  {#if name}<input type="hidden" {name} {value} {disabled} />{/if}
  <div class={classes.status} role="status" aria-live="polite">{status}</div>
</div>
{#if open && !disabled}
  <div
    bind:this={panel}
    use:portal
    id={`${id}-panel`}
    role="dialog"
    aria-label={label}
    class={classes.content}
    style={position}
  >
    <input
      bind:this={input}
      class={classes.input}
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      aria-controls={`${id}-list`}
      aria-activedescendant={activeId}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      aria-required={required}
      aria-busy={loading}
      {placeholder}
      value={query}
      onkeydown={keydown}
      oninput={(event) => {
        query = event.currentTarget.value;
        onSearch?.(query);
      }}
    />
    <div
      id={`${id}-list`}
      role="listbox"
      aria-label={label}
      aria-busy={loading}
      class={classes.listbox}
    >
      {#each shown as item, index (item.value)}
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions (Keyboard selection is owned by the input's active descendant.) -->
        <div
          id={`${id}-option-${index}`}
          role="option"
          tabindex="-1"
          aria-selected={item.value === value}
          aria-disabled={item.disabled ?? false}
          data-value={item.value}
          data-active={item.value === active}
          data-selected={item.value === value}
          data-disabled={item.disabled || undefined}
          class={classes.option}
          onpointermove={() => {
            if (!item.disabled) active = item.value;
          }}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => choose(item)}
        >
          {#if option}{@render option({
              option: item,
              selected: item.value === value,
              active: item.value === active,
            })}{:else}{item.label}{/if}
        </div>
      {/each}
    </div>
    {#if !shown.length}<div class={classes.empty}>
        {#if empty}{@render empty()}{:else}{emptyText}{/if}
      </div>{/if}
    {@render footer?.()}
  </div>
{/if}
