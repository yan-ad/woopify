<script module lang="ts">
  import type { IconSource } from '../content/icon-source';
  export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
    group?: string;
  }
</script>

<script lang="ts">
  import { onMount, tick, type Snippet } from 'svelte';
  import FieldShell, { describedById } from './FieldShell.svelte';
  import Icon from '../content/Icon.svelte';
  import Checkbox from './Checkbox.svelte';
  import Popover from '../overlays/Popover.svelte';
  import { resetControl, type BaseProps } from './props';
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
    placeholder,
    icon,
    defaultValue = '',
    value = $bindable(defaultValue),
    multiple = false,
    defaultValues = [],
    values = $bindable(defaultValues),
    children,
    options = [],
    onchange,
    oninput,
  }: BaseProps & {
    value?: string;
    defaultValue?: string;
    multiple?: boolean;
    values?: string[];
    defaultValues?: string[];
    placeholder?: string;
    icon?: IconSource;
    children?: Snippet;
    options?: SelectOption[];
    onchange?: (event: Event) => void;
    oninput?: (event: Event) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  let initial = value,
    initialValues = [...values];
  let popup: HTMLDivElement;
  let native: HTMLSelectElement;
  let trigger: HTMLButtonElement;
  let open = $state(false),
    active = $state(-1),
    width = $state(240);
  let legacyOptions = $state<SelectOption[]>([]);
  const items = $derived(options.length ? options : legacyOptions);
  const selected = $derived(multiple ? values : [value]);
  const text = $derived(
    items
      .filter((option) => selected.includes(option.value))
      .map((option) => option.label)
      .join(', '),
  );
  onMount(() => {
    legacyOptions = Array.from(native.options).map((option) => ({
      value: option.value,
      label: option.label,
      disabled: option.disabled,
    }));
    if (!multiple && !value && !placeholder) {
      value =
        Array.from(native.options).find((option) => option.defaultSelected && !option.disabled)
          ?.value ??
        items.find((option) => !option.disabled)?.value ??
        '';
      initial = value;
    }
  });
  $effect(() => {
    if (disabled || readOnly) open = false;
  });
  $effect(() => {
    if (!open) active = -1;
  });
  $effect(() => {
    if (!native) return;
    for (const option of native.options) option.selected = selected.includes(option.value);
    trigger?.setCustomValidity(
      required && !(multiple ? values.length : value) ? 'Please select an option.' : '',
    );
  });
  function show() {
    if (disabled || readOnly) return;
    width = trigger.getBoundingClientRect().width;
    open = true;
  }
  async function commit(option: SelectOption) {
    if (option.disabled || disabled || readOnly) return;
    if (multiple)
      values = values.includes(option.value)
        ? values.filter((v) => v !== option.value)
        : [...values, option.value];
    else {
      value = option.value;
      open = false;
    }
    await tick();
    const inputEvent = new Event('input', { bubbles: true });
    native.dispatchEvent(inputEvent);
    oninput?.(inputEvent);
    const changeEvent = new Event('change', { bubbles: true });
    native.dispatchEvent(changeEvent);
    onchange?.(changeEvent);
  }
  async function move(delta: number) {
    show();
    const enabled = items
      .map((option, index) => (option.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabled.length) return;
    const position = enabled.indexOf(active);
    active =
      position < 0
        ? delta > 0
          ? enabled[0]
          : enabled.at(-1)!
        : enabled[(position + delta + enabled.length) % enabled.length];
    await tick();
    document.getElementById(`${id}-option-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }
  async function focusMultiple(last = false) {
    show();
    await tick();
    await tick();
    const controls = popup.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]:not(:disabled)',
    );
    (last ? controls[controls.length - 1] : controls[0])?.focus();
  }
  function popupKey(event: KeyboardEvent) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      open = false;
      trigger.focus();
      return;
    }
    if (!multiple) return;
    const controls = Array.from(
      popup.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not(:disabled)'),
    );
    const index = controls.indexOf(document.activeElement as HTMLInputElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? controls.length - 1
            : index < 0
              ? event.key === 'ArrowDown'
                ? 0
                : controls.length - 1
              : (index + (event.key === 'ArrowDown' ? 1 : -1) + controls.length) % controls.length;
      controls[next]?.focus();
      controls[next]?.scrollIntoView?.({ block: 'nearest' });
    } else if (event.key === 'Enter' && index >= 0) {
      event.preventDefault();
      controls[index].click();
    }
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {disabled} {required}>
  <div
    class="control"
    class:with-icon={!!icon}
    class:readonly={readOnly}
    class:disabled
    class:invalid={!!error}
  >
    <button
      bind:this={trigger}
      {id}
      class="woopify-select-trigger"
      type="button"
      role={multiple ? 'button' : 'combobox'}
      aria-label={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
      aria-haspopup={multiple ? 'dialog' : 'listbox'}
      aria-expanded={open}
      aria-controls={`${id}-options`}
      aria-activedescendant={!multiple && open && active >= 0
        ? `${id}-option-${active}`
        : undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedById(id, details, error)}
      aria-readonly={!multiple && readOnly ? true : undefined}
      aria-required={!multiple && required ? true : undefined}
      {disabled}
      use:resetControl={() => {
        value = initial;
        values = [...initialValues];
        open = false;
      }}
      onclick={() => {
        trigger.focus();
        if (open) open = false;
        else show();
      }}
      onkeydown={(event) => {
        if (disabled || readOnly) return;
        if (multiple) {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            void focusMultiple(event.key === 'ArrowUp');
          }
          return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          void move(event.key === 'ArrowDown' ? 1 : -1);
        } else if (open && event.key === 'Enter' && active >= 0) {
          event.preventDefault();
          void commit(items[active]);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          open = false;
        } else if (event.key === 'Tab') open = false;
      }}
    >
      {#if icon}<span class="icon"><Icon type={icon} /></span>{/if}<span class="selected-text"
        >{text || placeholder || 'Select an option'}</span
      ><span class="indicator"><Icon type="select" /></span>
    </button>
  </div>
  <select
    bind:this={native}
    class="woopify-select-data"
    hidden
    aria-hidden="true"
    tabindex="-1"
    {name}
    {multiple}
    {disabled}
    {required}
    oninvalid={(event) => {
      event.preventDefault();
      trigger.focus();
    }}
  >
    {#each options as option}<option value={option.value} disabled={option.disabled}
        >{option.label}</option
      >{/each}
    {@render children?.()}
  </select>
</FieldShell>
<Popover
  anchor={id}
  bind:open
  inlineSize={`${width}px`}
  accessibilityLabel={multiple ? 'Select options' : undefined}
>
  <div
    bind:this={popup}
    class="select-options"
    id={`${id}-options`}
    role={multiple ? 'dialog' : 'listbox'}
    aria-label={`${typeof label === 'string' ? label : (accessibilityLabel ?? 'Select')} options`}
    onkeydown={popupKey}
  >
    {#each items as option, index}
      {#if option.group && (index === 0 || option.group !== items[index - 1].group)}<p
          class="group-label"
        >
          {option.group}
        </p>{/if}
      {#if multiple}<div class="checkbox-option">
          <Checkbox
            label={option.label}
            value={option.value}
            checked={values.includes(option.value)}
            disabled={option.disabled || disabled}
            {readOnly}
            onchange={() => void commit(option)}
          />
        </div>
      {:else}
        <!-- svelte-ignore a11y_click_events_have_key_events (Keyboard handled by the focused select trigger.) -->
        <div
          role="option"
          tabindex="-1"
          id={`${id}-option-${index}`}
          aria-selected={value === option.value}
          aria-disabled={option.disabled || undefined}
          class:active={active === index}
          onpointerdown={(event) => event.preventDefault()}
          onclick={() => void commit(option)}
        >
          {option.label}{#if value === option.value}<Icon type="check" />{/if}
        </div>
      {/if}
    {:else}<p class="empty">No options available</p>{/each}
  </div>
</Popover>

<style>
  .control {
    border-radius: 12px;
    background: #fff;
    color: #101010;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
  }
  .control:focus-within {
    box-shadow:
      0 0 0 1px #5083f0,
      0 0 0 3px #3573f60f;
  }
  .control.invalid {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  .control.invalid:focus-within {
    box-shadow:
      0 0 0 1px #ff394b,
      0 0 0 3px #eb001414;
  }
  .control.readonly {
    background: #f7f7f7;
    color: #606060;
    box-shadow: none;
  }
  .control.disabled {
    background: #fff;
    color: #a6a6a6;
    box-shadow: 0 0 0 1px #00000014;
  }
  .control button.woopify-select-trigger {
    appearance: none;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    inline-size: 100%;
    min-height: 32px;
    margin: 0;
    padding: 6px 8px 6px 12px;
    border: 0;
    border-radius: inherit;
    background: transparent;
    color: inherit;
    box-shadow: none;
    outline: none;
    font: inherit;
    line-height: 20px;
    cursor: pointer;
    box-sizing: border-box;
    text-align: start;
  }
  .control.readonly button,
  .control.disabled button {
    cursor: default;
  }
  .control.with-icon button.woopify-select-trigger {
    padding-inline-start: 8px;
    gap: 4px;
  }
  .control .woopify-select-trigger > .selected-text {
    flex: 1 1 0%;
    min-width: 0;
    text-align: start;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .icon,
  .indicator {
    display: flex;
    flex: none;
    color: #707070;
  }
  .control .woopify-select-trigger > .indicator {
    margin-inline-start: auto;
    flex: 0 0 20px;
    inline-size: 20px;
    justify-content: center;
  }
  .icon :global(> span),
  .indicator :global(> span) {
    color: inherit !important;
  }
  select.woopify-select-data[hidden] {
    display: none !important;
  }
  .select-options {
    padding: 4px;
    max-height: 260px;
    overflow-y: auto;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .select-options [role='option'] {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 8px;
    border-radius: 8px;
    color: #101010;
    cursor: pointer;
  }
  .select-options [role='option']:hover,
  .select-options .active,
  .checkbox-option:hover,
  .checkbox-option:focus-within {
    background: #f2f2f2;
  }
  .select-options [aria-disabled='true'] {
    color: #a6a6a6;
    cursor: default;
  }
  .checkbox-option {
    border-radius: 8px;
    padding: 0 8px;
  }
  .checkbox-option :global(.root) {
    width: 100%;
  }
  .checkbox-option :global(label) {
    display: flex;
    width: 100%;
    max-inline-size: none;
    min-height: 32px;
    box-sizing: border-box;
  }
  .group-label,
  .empty {
    margin: 0;
    padding: 8px;
    color: #616161;
  }
  .group-label {
    font-weight: 600;
  }
  @media (forced-colors: active) {
    .control {
      border: 1px solid CanvasText;
    }
    .control:focus-within {
      outline: 2px solid Highlight;
    }
  }
</style>
