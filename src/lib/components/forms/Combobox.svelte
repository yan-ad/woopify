<script module lang="ts">
  export interface ComboboxOption {
    value: string;
    label: string;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import type { BaseProps } from './props';
  import { resetControl } from './props';
  import FieldShell, { describedById } from './FieldShell.svelte';
  import Popover from '../overlays/Popover.svelte';
  import Icon from '../content/Icon.svelte';
  const uid = $props.id();
  let {
    id = uid,
    label,
    labelAccessibilityVisibility,
    accessibilityLabel,
    details,
    error,
    disabled = false,
    readOnly = false,
    required = false,
    name,
    options = [],
    defaultValue = '',
    value = $bindable(defaultValue),
    placeholder = 'Search options',
    emptyMessage = 'No options found',
    loadingMessage = 'Loading options…',
    loadErrorMessage = (error: unknown) =>
      error instanceof Error ? error.message : 'Could not load options',
    requiredMessage = 'Please select an option.',
    optionsAccessibilityLabel = 'Combobox options',
    loadOptions,
    debounce = 250,
    oninput,
    onchange,
  }: BaseProps & {
    options?: ComboboxOption[];
    loadOptions?: (query: string, context: { signal: AbortSignal }) => Promise<ComboboxOption[]>;
    debounce?: number;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    emptyMessage?: string;
    loadingMessage?: string;
    loadErrorMessage?: string | ((error: unknown) => string);
    requiredMessage?: string;
    optionsAccessibilityLabel?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value;
  let input: HTMLInputElement;
  let control: HTMLDivElement;
  let width = $state(240);
  let open = $state(false);
  let query = $state('');
  let filtering = $state(false);
  let active = $state(-1);
  let remote = $state<ComboboxOption[]>([]);
  let loading = $state(false);
  let requestError = $state('');
  let selectedOption = $state<ComboboxOption>();
  const available = $derived(loadOptions ? remote : options);
  const selectedLabel = $derived(
    options.find((option) => option.value === value)?.label ??
      available.find((option) => option.value === value)?.label ??
      (selectedOption?.value === value ? selectedOption.label : ''),
  );
  const search = $derived(filtering ? query : '');
  const shown = $derived(
    loading || requestError
      ? []
      : available.filter(
          (option) =>
            loadOptions ||
            !filtering ||
            option.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        ),
  );
  $effect(() => {
    const loader = loadOptions,
      text = search,
      delay = debounce;
    if (!loader || !open || disabled || readOnly) {
      loading = false;
      return;
    }
    const controller = new AbortController();
    let activeRequest = true;
    loading = true;
    requestError = '';
    active = -1;
    const timer = setTimeout(
      () => {
        void Promise.resolve()
          .then(() => loader(text, { signal: controller.signal }))
          .then((results) => {
            if (activeRequest) {
              remote = results;
              loading = false;
            }
          })
          .catch((error) => {
            if (activeRequest) {
              requestError =
                typeof loadErrorMessage === 'function' ? loadErrorMessage(error) : loadErrorMessage;
              loading = false;
            }
          });
      },
      Math.max(0, delay),
    );
    return () => {
      activeRequest = false;
      clearTimeout(timer);
      controller.abort();
    };
  });
  $effect(() => {
    if (!filtering) query = selectedLabel;
  });
  $effect(() => {
    if (disabled || readOnly) open = false;
  });
  $effect(() => {
    if (!open) {
      filtering = false;
      active = -1;
    }
  });
  $effect(() => {
    input?.setCustomValidity(required && !value ? requiredMessage : '');
  });
  function show() {
    if (disabled || readOnly) return;
    width = control.getBoundingClientRect().width;
    open = true;
  }
  function choose(option: ComboboxOption) {
    if (option.disabled || disabled || readOnly) return;
    selectedOption = option;
    value = option.value;
    filtering = false;
    query = option.label;
    open = false;
    const event = new Event('change', { bubbles: true });
    input.dispatchEvent(event);
    onchange?.(event);
  }
  async function move(delta: number) {
    show();
    const enabled = shown
      .map((option, index) => (option.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabled.length) {
      active = -1;
      return;
    }
    const position = enabled.indexOf(active);
    active =
      position < 0
        ? delta > 0
          ? enabled[0]
          : enabled[enabled.length - 1]
        : enabled[(position + delta + enabled.length) % enabled.length];
    await tick();
    document.getElementById(`${id}-option-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {disabled} {required}>
  <div
    bind:this={control}
    class="combobox-control"
    class:invalid={!!error}
    class:disabled
    class:readonly={readOnly}
  >
    <input
      bind:this={input}
      class="woopify-combobox-input"
      {id}
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-busy={loading}
      aria-expanded={open}
      aria-controls={`${id}-listbox`}
      aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
      aria-label={accessibilityLabel}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedById(id, details, error)}
      aria-required={required}
      {disabled}
      readonly={readOnly}
      {placeholder}
      autocomplete="off"
      value={query}
      use:resetControl={() => {
        value = initial;
        filtering = false;
        open = false;
      }}
      onclick={show}
      oninput={(event) => {
        query = event.currentTarget.value;
        filtering = true;
        active = -1;
        show();
        oninput?.(event);
      }}
      onblur={() => {
        open = false;
        filtering = false;
      }}
      onkeydown={(event) => {
        if (event.isComposing || disabled || readOnly) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          void move(event.key === 'ArrowDown' ? 1 : -1);
        } else if (event.key === 'Enter' && open && active >= 0) {
          event.preventDefault();
          choose(shown[active]);
        } else if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          open = false;
          filtering = false;
        } else if (event.key === 'Tab') {
          open = false;
          filtering = false;
        }
      }}
    />
    <span class="indicator" aria-hidden="true"><Icon type="chevron-down" /></span>
  </div>
  <input type="hidden" {name} {value} {disabled} />
</FieldShell>
<Popover
  anchor={id}
  bind:open
  inlineSize={`${width}px`}
  accessibilityLabel={optionsAccessibilityLabel}
>
  <div
    class="combobox-options"
    role="listbox"
    id={`${id}-listbox`}
    aria-label={optionsAccessibilityLabel}
  >
    {#if loading}<p class="empty" role="status">{loadingMessage}</p>{:else if requestError}<p
        class="empty"
        role="alert"
      >
        {requestError}
      </p>{:else}
      {#each shown as option, index}
        <!-- svelte-ignore a11y_click_events_have_key_events (Options use aria-activedescendant; DOM focus stays on the input.) -->
        <div
          role="option"
          tabindex="-1"
          id={`${id}-option-${index}`}
          aria-selected={value === option.value}
          aria-disabled={option.disabled || undefined}
          class:active={active === index}
          onpointerdown={(event) => event.preventDefault()}
          onclick={() => choose(option)}
        >
          {option.label}{#if value === option.value}<Icon type="check" />{/if}
        </div>
      {:else}<p class="empty" role="status">{emptyMessage}</p>{/each}
    {/if}
  </div>
</Popover>

<style>
  .combobox-control {
    display: flex;
    align-items: center;
    position: relative;
    border-radius: 12px;
    min-height: 32px;
    background: #fff;
    color: #101010;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 0 0 1px #00000021;
  }
  .combobox-control:focus-within {
    box-shadow:
      0 0 0 1px #5083f0,
      0 0 0 3px #3573f60f;
  }
  .combobox-control.invalid {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  .combobox-control.invalid:focus-within {
    box-shadow:
      0 0 0 1px #ff394b,
      0 0 0 3px #eb001414;
  }
  .combobox-control.readonly {
    background: #f7f7f7;
    color: #606060;
    box-shadow: none;
  }
  .combobox-control.disabled {
    background: #fff;
    color: #a6a6a6;
    box-shadow: 0 0 0 1px #00000014;
  }
  .combobox-control input.woopify-combobox-input[type='text'],
  .combobox-control input.woopify-combobox-input[type='text']:focus,
  .combobox-control input.woopify-combobox-input[type='text']:disabled {
    appearance: none;
    width: 100%;
    min-width: 0;
    min-height: 0;
    margin: 0;
    padding: 6px 32px 6px 12px;
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    font: inherit;
    line-height: 20px;
    outline: none;
    box-shadow: none;
    opacity: 1;
    box-sizing: border-box;
  }
  .indicator {
    position: absolute;
    inset-inline-end: 8px;
    display: flex;
    pointer-events: none;
  }
  .combobox-options {
    padding: 4px;
    max-height: 240px;
    overflow-y: auto;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .combobox-options [role='option'] {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
    color: #101010;
  }
  .combobox-options [role='option']:hover,
  .combobox-options .active {
    background: #f2f2f2;
  }
  .combobox-options [aria-disabled='true'] {
    color: #a6a6a6;
    cursor: default;
  }
  .empty {
    margin: 0;
    padding: 8px;
    color: #616161;
  }
  @media (forced-colors: active) {
    .combobox-control {
      border: 1px solid CanvasText;
    }
    .combobox-control:focus-within {
      outline: 2px solid Highlight;
    }
  }
</style>
