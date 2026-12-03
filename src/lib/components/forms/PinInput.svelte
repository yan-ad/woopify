<script module lang="ts">
  import type { BaseProps } from './props';
  export interface PinInputProps extends BaseProps {
    value?: string;
    defaultValue?: string;
    length?: number;
    mode?: 'pin' | 'otp';
    /** PINs are masked by default; OTPs are visible. */
    masked?: boolean;
    characterSet?: 'numeric' | 'alphanumeric';
    /** Number of slots per group; 0 renders one continuous group. */
    groupSize?: number;
    /** Space between slots; joined by default. */
    gap?: 'none' | 'base';
    autocomplete?: string;
    oninput?: (event: Event) => void;
    onchange?: (event: Event) => void;
    oncomplete?: (value: string) => void;
    onfocus?: (event: FocusEvent) => void;
    onblur?: (event: FocusEvent) => void;
  }
</script>

<script lang="ts">
  import { tick, onDestroy } from 'svelte';
  import FieldShell, { describedById } from './FieldShell.svelte';
  import { resetControl } from './props';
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
    length = 6,
    mode = 'otp',
    masked = mode === 'pin',
    characterSet = 'numeric',
    groupSize = 3,
    gap = 'none',
    autocomplete = mode === 'otp' ? 'one-time-code' : 'off',
    oninput,
    onchange,
    oncomplete,
    onfocus,
    onblur,
  }: PinInputProps = $props();
  const count = $derived(Math.max(1, Math.min(32, Math.trunc(length) || 6)));
  const grouping = $derived(Math.max(0, Math.trunc(groupSize) || 0));
  const normalize = (text: string) =>
    text.replace(characterSet === 'numeric' ? /[^0-9]/g : /[^a-zA-Z0-9]/g, '').slice(0, count);
  const display = $derived(normalize(value));
  // svelte-ignore state_referenced_locally
  const initial = defaultValue || value;
  let input: HTMLInputElement;
  let focused = $state(false);
  let selection = $state(0);
  let selectedEnd = $state(0);
  let composing = false;
  let revealedIndex = $state(-1);
  let revealedValue = $state('');
  let revealTimer: ReturnType<typeof setTimeout> | undefined;
  function conceal() {
    clearTimeout(revealTimer);
    revealTimer = undefined;
    revealedIndex = -1;
    revealedValue = '';
  }
  const revealActive = $derived(
    mode === 'pin' && masked && focused && !disabled && !readOnly && display === revealedValue,
  );
  onDestroy(conceal);
  function syncSelection() {
    if (!input) return;
    selection = input.selectionStart ?? 0;
    selectedEnd = input.selectionEnd ?? selection;
  }
  function update(event: Event) {
    if (composing || disabled || readOnly) return;
    const position = input.selectionStart ?? input.value.length;
    const nextPosition = normalize(input.value.slice(0, position)).length;
    const previous = display;
    conceal();
    value = normalize(input.value);
    const edit = event as InputEvent;
    if (
      mode === 'pin' &&
      masked &&
      focused &&
      edit.inputType === 'insertText' &&
      edit.data?.length === 1 &&
      normalize(edit.data) === edit.data &&
      value !== previous &&
      nextPosition > 0
    ) {
      revealedIndex = nextPosition - 1;
      revealedValue = value;
      revealTimer = setTimeout(conceal, 1000);
    }
    input.value = value;
    input.setSelectionRange(nextPosition, nextPosition);
    syncSelection();
    oninput?.(event);
    if (value.length === count && value !== previous) oncomplete?.(value);
  }
  async function paste(event: ClipboardEvent) {
    if (disabled || readOnly) return;
    const text = event.clipboardData?.getData('text');
    if (text === undefined) return;
    event.preventDefault();
    conceal();
    const pasted = normalize(text);
    const start = input.selectionStart ?? display.length;
    const end = input.selectionEnd ?? start;
    const previous = display;
    value = normalize(display.slice(0, start) + pasted + display.slice(end));
    await tick();
    if (!input) return;
    input.value = value;
    input.setSelectionRange(
      Math.min(start + pasted.length, count),
      Math.min(start + pasted.length, count),
    );
    syncSelection();
    oninput?.(new Event('input', { bubbles: true }));
    if (value.length === count && value !== previous) oncomplete?.(value);
  }
  function pick(event: PointerEvent) {
    if (disabled) return;
    const host = event.currentTarget as HTMLElement;
    const slots = [...host.querySelectorAll<HTMLElement>('[data-pin-slot]')];
    const index = slots.findIndex((slot) => {
      const rect = slot.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right;
    });
    if (index < 0) return;
    event.preventDefault();
    input.focus();
    const start = Math.min(index, display.length);
    input.setSelectionRange(start, Math.min(start + 1, display.length));
    syncSelection();
  }
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error} {required} {disabled}>
  <!-- svelte-ignore a11y_no_static_element_interactions (Pointer coordinates place the native input selection in the matching visual slot.) -->
  <div class="pin-control" class:disabled class:invalid={!!error} onpointerdown={pick} dir="ltr">
    <div class="slots" data-gap={gap} aria-hidden="true">
      {#each Array(count) as _, index}
        {#if grouping && index && index % grouping === 0}<span class="separator">−</span>{/if}
        <span
          data-pin-slot
          class="slot"
          class:first={index === 0 || (!!grouping && index % grouping === 0)}
          class:last={index === count - 1 || (!!grouping && (index + 1) % grouping === 0)}
          class:active={focused && index === Math.min(selection, count - 1)}
          class:selected={focused && index >= selection && index < selectedEnd}
          ><span
            class="slot-placeholder"
            class:filled={!!display[index]}
            class:masked-filled={masked &&
              !!display[index] &&
              !(revealActive && index === revealedIndex)}
            class:editing={focused && !readOnly && index === selection}
          ></span>{masked
            ? revealActive && index === revealedIndex
              ? display[index]
              : ''
            : (display[index] ??
              '')}{#if focused && !readOnly && index === selection && !display[index]}<span
              class="caret"
            ></span>{/if}</span
        >
      {/each}
    </div>
    <input
      {id}
      {name}
      type={masked ? 'password' : 'text'}
      value={display}
      {disabled}
      readonly={readOnly}
      {required}
      autocomplete={autocomplete as HTMLInputElement['autocomplete']}
      inputmode={characterSet === 'numeric' ? 'numeric' : 'text'}
      pattern={characterSet === 'numeric' ? `[0-9]{${count}}` : `[a-zA-Z0-9]{${count}}`}
      aria-label={accessibilityLabel ??
        (label ? undefined : mode === 'pin' ? 'PIN' : 'Verification code')}
      aria-describedby={describedById(id, details, error)}
      aria-invalid={error ? 'true' : undefined}
      autocapitalize="off"
      spellcheck={false}
      bind:this={input}
      use:resetControl={() => {
        conceal();
        value = normalize(initial);
        input.value = value;
        selection = 0;
        selectedEnd = 0;
      }}
      oninput={update}
      onchange={(event) => onchange?.(event)}
      onpaste={paste}
      onselect={syncSelection}
      onkeyup={syncSelection}
      oncompositionstart={() => (composing = true)}
      oncompositionend={(event) => {
        composing = false;
        update(event);
      }}
      onfocus={(event) => {
        focused = true;
        syncSelection();
        onfocus?.(event);
      }}
      onblur={(event) => {
        focused = false;
        conceal();
        onblur?.(event);
      }}
    />
  </div>
</FieldShell>

<style>
  .pin-control {
    position: relative;
    inline-size: max-content;
    max-inline-size: 100%;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .slots {
    display: flex;
    align-items: center;
  }
  .slot {
    display: grid;
    place-items: center;
    position: relative;
    box-sizing: border-box;
    inline-size: 36px;
    block-size: 36px;
    border: 1px solid #d4d4d4;
    border-inline-end: 0;
    background: #fff;
    color: #101010;
    font-size: 16px;
    line-height: 20px;
  }
  .slots[data-gap='base'] {
    gap: 8px;
  }
  .slots[data-gap='base'] .slot {
    border-inline-end: 1px solid #d4d4d4;
    border-radius: 8px;
  }
  .slots[data-gap='base'] .separator {
    padding-inline: 2px;
  }
  .slot.first {
    border-start-start-radius: 8px;
    border-end-start-radius: 8px;
  }
  .slot.last {
    border-inline-end: 1px solid #d4d4d4;
    border-start-end-radius: 8px;
    border-end-end-radius: 8px;
  }
  .slot.active {
    z-index: 1;
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 1px;
  }
  .slot.selected {
    background: color-mix(in srgb, var(--woopify-primary, #101010) 12%, white);
  }
  .separator {
    padding-inline: 10px;
    color: #606060;
    font-size: 16px;
  }
  .pin-control input {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    min-inline-size: 0;
    min-block-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    opacity: 0;
    font-size: 16px;
    cursor: text;
  }
  .slot-placeholder {
    position: absolute;
    inline-size: 10px;
    block-size: 10px;
    box-sizing: border-box;
    border: 1.5px solid #a6a6a6;
    border-radius: 50%;
    pointer-events: none;
    opacity: 1;
    transform: translateY(0);
    transition:
      transform 180ms ease,
      opacity 180ms ease;
  }
  .slot-placeholder.filled {
    transform: translateY(-10px);
    opacity: 0;
  }
  .slot-placeholder.masked-filled {
    transform: translateY(0);
    opacity: 1;
    border-color: currentColor;
    background-color: currentColor;
  }
  .slot-placeholder.editing:not(.filled) {
    opacity: 0;
    transition: none;
  }
  .caret {
    position: absolute;
    inline-size: 1px;
    block-size: 18px;
    background: currentColor;
    animation: pin-caret 1s step-end infinite;
  }
  .disabled {
    opacity: 0.5;
  }
  .disabled input {
    cursor: not-allowed;
  }
  .invalid .slot {
    border-color: #b42318;
  }
  .invalid .slot.active {
    outline-color: #b42318;
  }
  @keyframes pin-caret {
    50% {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .slot-placeholder {
      transition: none;
    }
    .caret {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .slot {
      border-color: ButtonText;
      color: CanvasText;
      background: Canvas;
    }
    .slot.active {
      outline-color: Highlight;
    }
  }
</style>
