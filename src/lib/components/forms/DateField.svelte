<script lang="ts">
  import { tick } from 'svelte';
  import type { FieldProps } from './props';
  import { dateAllowed, resetControl } from './props';
  import FieldShell from './FieldShell.svelte';
  import DatePicker from './DatePicker.svelte';
  import Popover from '../overlays/Popover.svelte';
  import { focusControl } from './focus-control';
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
    defaultValue = '',
    value = $bindable(defaultValue),
    placeholder = 'YYYY-MM-DD',
    autocomplete,
    allow = '',
    disallow = '',
    allowDays = '',
    disallowDays = '',
    defaultView,
    view = $bindable(defaultView || value.slice(0, 7) || new Date().toISOString().slice(0, 7)),
    oninput,
    onchange,
    onfocus,
    onblur,
    oninvalid,
    onviewchange,
  }: FieldProps = $props();
  // svelte-ignore state_referenced_locally
  const initial = value,
    initialView = view;
  let input: HTMLInputElement;
  let open = $state(false);
  let draft = $state('');
  let focused = $state(false);
  let restoringFocus = false;
  let pointerFocusing = false;
  const monthNames = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];
  function parse(text: string): string | undefined {
    const iso = text.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const long = text.trim().match(/^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i);
    if (!iso && !long) return undefined;
    const year = Number(iso?.[1] ?? long?.[3]);
    const month = iso ? Number(iso[2]) - 1 : monthNames.indexOf(long![1].toLowerCase());
    const day = Number(iso?.[3] ?? long?.[2]);
    const date = new Date(0);
    date.setFullYear(year, month, day);
    date.setHours(12, 0, 0, 0);
    if (
      month < 0 ||
      month > 11 ||
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    )
      return undefined;
    return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  function format(text: string) {
    const iso = parse(text);
    return iso
      ? new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : text;
  }
  $effect(() => {
    draft = focused && !readOnly ? (parse(value) ?? value) : format(value);
  });
  function validate(text = draft) {
    const iso = parse(text);
    input?.setCustomValidity(
      !text
        ? ''
        : !iso
          ? 'Enter a valid date, such as September 15, 2026.'
          : !dateAllowed(iso, allow, disallow, allowDays, disallowDays)
            ? 'Choose an allowed date.'
            : '',
    );
    return iso;
  }
  function edit(event: Event) {
    draft = (event.currentTarget as HTMLInputElement).value;
    const iso = validate();
    value = draft ? (iso ?? draft) : '';
    if (iso) view = iso.slice(0, 7);
    oninput?.(event);
  }
  async function choose(event: Event) {
    draft = parse(value) ?? value;
    validate(draft);
    restoringFocus = true;
    open = false;
    await tick();
    input?.focus();
    setTimeout(() => {
      restoringFocus = false;
    }, 0);
    const inputEvent = new Event('input', { bubbles: true });
    const changeEvent = new Event('change', { bubbles: true });
    input.dispatchEvent(inputEvent);
    input.dispatchEvent(changeEvent);
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {required} {disabled}>
  <div
    id={`${uid}-anchor`}
    class="date-control"
    class:disabled
    class:readonly={readOnly}
    class:invalid={!!error}
    use:focusControl={() => input}
  >
    <button
      class="calendar-trigger"
      type="button"
      aria-label="Choose date"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={`${uid}-calendar`}
      disabled={disabled || readOnly}
      onclick={() => (open = !open)}
    >
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"
        ><rect x="3" y="4.5" width="14" height="12.5" rx="3" /><path
          d="M3 8h14M6.5 3v3M13.5 3v3"
        /></svg
      >
    </button>
    <input
      class="woopify-input"
      bind:this={input}
      {id}
      type="text"
      value={draft}
      {placeholder}
      {disabled}
      readonly={readOnly}
      {required}
      autocomplete={autocomplete as 'on' | 'off'}
      aria-label={accessibilityLabel}
      aria-describedby={[details ? `${id}-details` : '', error ? `${id}-error` : '']
        .filter(Boolean)
        .join(' ') || undefined}
      aria-invalid={error ? true : undefined}
      use:resetControl={() => {
        value = initial;
        view = initialView;
        draft = focused && !readOnly ? (parse(initial) ?? initial) : format(initial);
        open = false;
        input.setCustomValidity('');
      }}
      onpointerdown={() => {
        pointerFocusing = true;
      }}
      onpointerup={() => {
        pointerFocusing = false;
      }}
      onpointercancel={() => {
        pointerFocusing = false;
      }}
      onclick={() => {
        pointerFocusing = false;
        if (!disabled && !readOnly) open = true;
      }}
      oninput={edit}
      onchange={(event) => {
        validate();
        draft = focused && !readOnly ? (parse(value) ?? value) : format(value);
        onchange?.(event);
      }}
      onfocus={(event) => {
        focused = true;
        draft = readOnly ? format(value) : (parse(value) ?? value);
        if (!restoringFocus && !pointerFocusing && !disabled && !readOnly) open = true;
        onfocus?.(event);
      }}
      onblur={(event) => {
        focused = false;
        validate();
        draft = format(value);
        onblur?.(event);
      }}
      {oninvalid}
      onkeydown={(event) => {
        if (event.key === 'ArrowDown' && !disabled && !readOnly) {
          event.preventDefault();
          open = true;
        }
      }}
    />
    <input type="hidden" {name} value={parse(value) ?? ''} {disabled} />
  </div>
</FieldShell>
<Popover
  id={`${uid}-calendar`}
  anchor={`${uid}-anchor`}
  open={open && !disabled && !readOnly}
  onhide={() => (open = false)}
  accessibilityLabel="Choose date"
  inlineSize="248px"
>
  <div class="calendar-panel">
    <DatePicker
      bind:value
      bind:view
      {allow}
      {disallow}
      {allowDays}
      {disallowDays}
      onchange={choose}
      {onviewchange}
    />
  </div>
</Popover>

<style>
  .calendar-panel {
    box-sizing: border-box;
    width: 100%;
    max-width: calc(100vw - 32px);
    padding-block: 8px 12px;
  }
  .date-control {
    outline: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    min-block-size: 32px;
    min-inline-size: 0;
    padding-inline: 8px 12px;
    border-radius: 12px;
    background: white;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
  }
  .date-control:not(.readonly, .disabled):focus-within {
    box-shadow:
      0 0 0 1px #5083f0,
      0 0 0 3px rgb(53 115 246 / 6%),
      0 4px 20px 2px rgb(53 115 246 / 6%),
      inset 0 0 8px 1px rgb(53 115 246 / 5%);
  }
  .date-control.invalid {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  input.woopify-input[type='text'] {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
    padding: 5px 0;
    border: 0;
    border-radius: inherit;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }
  .calendar-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 20px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #606060;
    cursor: pointer;
  }
  svg {
    width: 20px;
    height: 20px;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  .calendar-trigger:focus-visible {
    outline: 2px solid #5083f0;
    outline-offset: 1px;
  }
  .date-control.readonly:not(.disabled) {
    background: #f7f7f7;
    color: #4a4a4a;
    box-shadow: none;
  }
  .date-control.disabled {
    background: #fff;
    color: #a3a3a3;
    box-shadow: 0 0 0 1px #e3e3e3;
  }
  .disabled .calendar-trigger {
    color: #a3a3a3;
  }

  .calendar-trigger:disabled {
    cursor: default;
  }
  @media (forced-colors: active) {
    .date-control:focus-within {
      outline: 2px solid Highlight;
    }
  }

  .date-control.invalid:focus-within {
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #ff394b,
      0 0 0 3px rgb(235 0 20 / 8%),
      0 4px 20px 2px rgb(235 0 20 / 6%),
      inset 0 0 8px 1px rgb(216 59 78 / 5%);
  }

  .date-control input.woopify-input[type='text'] {
    appearance: none;
    margin: 0;
    min-height: 0;
    box-shadow: none;
    outline: none;
    background: transparent;
    color: inherit;
    border: 0;
    vertical-align: middle;
  }
  .date-control input.woopify-input[type='text']:focus {
    border: 0;
    box-shadow: none;
    outline: none;
  }
  .date-control input.woopify-input[type='text']:disabled {
    background: transparent;
    color: inherit;
    opacity: 1;
    -webkit-text-fill-color: currentColor;
  }
</style>
