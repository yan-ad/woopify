<script lang="ts">
  import Icon from '../content/Icon.svelte';
  import type { Component } from 'svelte';
  import { getContext, onMount, type Snippet } from 'svelte';
  import { CHOICES, type ChoiceContext } from './choice-context';
  import { resetControl, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    value,
    label,
    children,
    details,
    disabled = false,
    accessibilityLabel,
    defaultSelected = false,
    selected = $bindable(defaultSelected),
    secondaryContent,
    image,
    icon,
    checkIcon,
  }: BaseProps & {
    value: string;
    children?: Snippet;
    selected?: boolean;
    defaultSelected?: boolean;
    secondaryContent?: Snippet;
    image?: string;
    icon?: Component<any>;
    checkIcon?: Snippet<[{ value: string; selected: boolean; disabled: boolean }]>;
  } = $props();
  const group = getContext<ChoiceContext | undefined>(CHOICES);
  // svelte-ignore state_referenced_locally
  const initialSelected = selected;
  onMount(() => {
    if (initialSelected) group?.register(value);
  });
  const checked = $derived(group ? group.values.includes(value) : selected);
  const card = $derived(group?.variant === 'card');
  const multiple = $derived(!!group?.multiple);
  /* Polaris: a disabled list overrides each choice */
  const isDisabled = $derived(!!group?.disabled || disabled);
  const error = $derived(!!group?.error);
  const describedBy = $derived(
    [details ? `${id}-details` : '', group?.describedBy].filter(Boolean).join(' ') || undefined,
  );
</script>

<div class="choice-item" class:woopify-choice-card={card}>
  <label for={id} class="choice" class:disabled={isDisabled} class:selected={checked}>
    <span class="control">
      {#if multiple}
        <input
          {id}
          type="checkbox"
          class="cb"
          class:checked
          class:disabled={isDisabled}
          name={group?.name}
          {value}
          disabled={isDisabled}
          {checked}
          use:resetControl={() => {
            if (!group) selected = initialSelected;
          }}
          aria-label={accessibilityLabel}
          aria-labelledby={card && !accessibilityLabel ? `${id}-text` : undefined}
          aria-describedby={describedBy}
          aria-invalid={error || undefined}
          onchange={(e) => {
            selected = e.currentTarget.checked;
            group?.choose(value, selected, e);
          }}
        />
        <span class="box" class:error aria-hidden="true">
          <svg class="icon-checked" fill="none" viewBox="0 0 16 16"
            ><path
              class:path-checked={checked}
              d="M2.625 6.5L4.31197 8.74929C4.40826 8.87769 4.59887 8.88338 4.70266 8.76097L9.375 3.25"
            /></svg
          >
        </span>
      {:else}
        <input
          {id}
          type="radio"
          required={group?.required}
          class="radio"
          name={group?.name}
          {value}
          disabled={isDisabled}
          {checked}
          use:resetControl={() => {
            if (!group) selected = initialSelected;
          }}
          aria-label={accessibilityLabel}
          aria-labelledby={card && !accessibilityLabel ? `${id}-text` : undefined}
          aria-describedby={describedBy}
          data-error={error || undefined}
          onchange={(e) => {
            selected = e.currentTarget.checked;
            group?.choose(value, selected, e);
          }}
        />
      {/if}
    </span>
    {#if card && (image || icon)}<span class="graphic" aria-hidden="true"
        >{#if image}<img src={image} alt="" />{:else}<Icon type={icon} />{/if}</span
      >{/if}
    <span class="copy"
      ><span id={`${id}-text`} class="text"
        >{#if children}{@render children()}{:else if typeof label === 'string'}{label}{:else if label}{@render label()}{/if}</span
      >
      {#if card && details}<span id={`${id}-details`} class="card-details"
          >{#if typeof details === 'string'}{details}{:else}{@render details()}{/if}</span
        >{/if}
    </span>
    {#if card && checkIcon}<span class="check-icon" aria-hidden="true"
        >{@render checkIcon({ value, selected: checked, disabled: isDisabled })}</span
      >{/if}
  </label>

  {#if details && !card}
    <div id={`${id}-details`} class="details" class:disabled={isDisabled}>
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>
  {/if}

  {#if secondaryContent}
    <div class="secondary">{@render secondaryContent()}</div>
  {/if}
</div>

<style>
  /* Values measured from Polaris `s-choice-list` / `s-choice` (polaris-2.0.js, App Home admin). */
  .choice-item {
    display: contents;
  }
  .choice-item *,
  .choice-item *::before,
  .choice-item *::after {
    box-sizing: border-box;
  }

  .choice {
    position: relative;
    display: inline-flex;
    align-items: flex-start;
    gap: 12px;
    max-inline-size: fit-content;
    padding-block: 4px;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    font-weight: 400;
    color: #101010;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .choice-item.woopify-choice-card {
    display: block;
    min-inline-size: 0;
  }
  .woopify-choice-card .choice {
    display: flex;
    align-items: center;
    gap: 12px;
    inline-size: 100%;
    max-inline-size: none;
    min-block-size: 64px;
    padding-block: 12px;
    padding-inline: 12px 16px;
    border: 1px solid #dedede;
    border-radius: 12px;
    background: #fff;
  }
  .woopify-choice-card .choice.selected {
    background: color-mix(in srgb, var(--woopify-primary, #101010) 10%, white);
    border-color: var(--woopify-primary, #101010);
    box-shadow: inset 0 0 0 1px var(--woopify-primary, #101010);
  }
  .woopify-choice-card .choice:not(.disabled):hover {
    border-color: var(--woopify-primary, #101010);
  }
  .woopify-choice-card .choice:has(input:focus-visible) {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 2px;
  }
  .woopify-choice-card .control {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    min-block-size: 0;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .copy {
    display: contents;
  }
  .woopify-choice-card .copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-inline-size: 0;
  }
  .woopify-choice-card .text {
    font-weight: 600;
  }
  .check-icon {
    inline-size: 20px;
    min-block-size: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    margin-inline-start: auto;
    color: var(--woopify-primary, #101010);
  }
  .card-details {
    line-height: 20px;
  }
  .graphic {
    display: grid;
    place-items: center;
    flex: 0 0 40px;
    inline-size: 40px;
    block-size: 40px;
    border: 1px solid #dedede;
    border-radius: 4px;
    background: #fff;
  }
  .graphic img {
    inline-size: 24px;
    block-size: 24px;
    object-fit: contain;
  }
  .woopify-choice-card .graphic :global(> span) {
    inline-size: 24px;
    block-size: 24px;
  }
  .woopify-choice-card .graphic :global(span.external > svg) {
    width: 24px !important;
    height: 24px !important;
    inline-size: 24px !important;
    block-size: 24px !important;
  }
  .woopify-choice-card .choice.disabled {
    background: #f7f7f7;
    border-color: #dedede;
    box-shadow: none;
    color: #8a8a8a;
    cursor: not-allowed;
  }
  .woopify-choice-card .choice.disabled .graphic {
    opacity: 0.5;
  }
  .woopify-choice-card .choice.disabled .check-icon {
    color: #8a8a8a;
  }
  .choice.disabled {
    cursor: default;
    color: #a6a6a6;
  }

  .control {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    min-block-size: 20px;
  }

  /* ---------- radio (single) ---------- */
  input.radio[type='radio'] {
    appearance: none;
    padding: 0;
    border: 0;
    min-width: 0;
    min-height: 0;
    vertical-align: middle;
    flex: 0 0 auto;
    inline-size: 14px;
    block-size: 14px;
    margin: 1px;
    outline: 0;
    border-radius: 50%;
    background-color: transparent;
    box-shadow:
      0 2px 3px -1px rgba(0, 0, 0, 0.04),
      0 3px 4px -1.5px rgba(0, 0, 0, 0.04),
      0 0 0 1px rgba(0, 0, 0, 0.2);
    cursor: inherit;
  }
  input.radio[type='radio']::after {
    content: '';
    display: block;
    inline-size: 100%;
    block-size: 100%;
    border-radius: 50%;
    background: #fff;
    transform: scale(0.9375);
    transition:
      opacity 100ms cubic-bezier(0.19, 0.91, 0.38, 1),
      transform 100ms cubic-bezier(0.19, 0.91, 0.38, 1);
  }
  /* hover anywhere on the row */
  .choice:hover input.radio[type='radio']:not(:disabled, :checked)::after {
    background: #f7f7f7;
  }
  /* pressing an unselected row shrinks the inner circle (the ring thickens) */
  .choice:active input.radio[type='radio']:not(:disabled, :checked)::after {
    transform: scale(0.75);
  }
  /* selected: black disc, white dot pops in */
  input.radio[type='radio']:checked {
    background-color: var(--woopify-primary, #101010);
    box-shadow:
      0 1px 1px -0.5px rgba(0, 0, 0, 0.13),
      inset 0 0 0 0.5px rgba(0, 0, 0, 0.4),
      inset 0 1.5px 2px -1px rgba(255, 255, 255, 0.42);
  }
  input.radio[type='radio']:checked:not(:disabled) {
    inline-size: 16px;
    block-size: 16px;
    margin: 0;
  }
  input.radio[type='radio']:checked::after {
    background: var(--woopify-primary-foreground, #fff);
    transform: scale(0.5);
    opacity: 1;
    animation: fade-on-checked 100ms;
  }
  @keyframes fade-on-checked {
    0% {
      transform: scale(0);
      opacity: 0;
    }
  }
  input.radio[type='radio']:disabled {
    background-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
  }
  input.radio[type='radio']:disabled::after {
    background-color: transparent;
  }
  input.radio[type='radio']:focus-visible {
    outline: 2px solid #447fff;
    outline-offset: 2px;
  }
  input.radio[type='radio']:checked:focus-visible {
    outline-offset: 1px;
  }

  input.radio[type='radio']::before,
  input.cb[type='checkbox']::before {
    content: none;
    display: none;
  }

  /* ---------- checkbox (multiple) — same as s-checkbox ---------- */
  input.cb[type='checkbox'] {
    appearance: none;
    border: 0;
    padding: 0;
    min-width: 0;
    min-height: 0;
    position: absolute;
    inline-size: 14px;
    block-size: 14px;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .box {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    inline-size: 14px;
    block-size: 14px;
    margin: 1px;
    pointer-events: none;
    border-radius: 4px;
    background-color: #fff;
    box-shadow:
      0 2px 3px -1px rgba(0, 0, 0, 0.04),
      0 3px 4px -1.5px rgba(0, 0, 0, 0.04),
      0 0 0 1px rgba(0, 0, 0, 0.2);
    transition:
      background-color 100ms cubic-bezier(0.19, 0.91, 0.38, 1),
      box-shadow 100ms cubic-bezier(0.19, 0.91, 0.38, 1);
  }
  input.cb[type='checkbox']:not(.checked, .disabled):hover + .box {
    background-color: #f7f7f7;
  }
  input.cb[type='checkbox'].checked:not(.disabled) + .box {
    inline-size: 16px;
    block-size: 16px;
    margin: 0;
    border-radius: 5px;
    background-color: var(--woopify-primary, #101010);
    box-shadow:
      0 1px 1px -0.5px rgba(0, 0, 0, 0.13),
      inset 0 0 0 0.5px rgba(0, 0, 0, 0.4),
      inset 0 1.5px 2px -1px rgba(255, 255, 255, 0.42);
  }
  input.cb[type='checkbox'].disabled + .box {
    background-color: rgba(0, 0, 0, 0.08);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    transition: none;
  }
  input.cb[type='checkbox']:focus-visible + .box {
    outline: 2px solid #447fff;
    outline-offset: 2px;
  }
  input.cb[type='checkbox'].checked:focus-visible + .box {
    outline-offset: 1px;
  }
  .icon-checked {
    flex: none;
    inline-size: 14px;
    block-size: 14px;
    filter: drop-shadow(rgba(0, 0, 0, 0.12) 0 2px 2px) drop-shadow(rgba(0, 0, 0, 0.12) 0 1px 1px)
      drop-shadow(rgba(0, 0, 0, 0.06) 0 0 0);
  }
  input.cb[type='checkbox'].disabled + .box .icon-checked {
    filter: none;
  }
  .icon-checked path {
    opacity: 0;
    stroke: var(--woopify-primary-foreground, #fff);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: translate(2px, 2px);
  }
  .icon-checked .path-checked {
    stroke-dasharray: 11;
    stroke-dashoffset: 0;
    animation: draw-check 150ms linear 1 normal forwards;
  }
  @keyframes draw-check {
    0% {
      stroke-dashoffset: 11;
      opacity: 0;
    }
    100% {
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }

  /* ---------- per-choice details + secondary content ---------- */
  .details {
    margin-inline-start: 24px;
    padding-block-end: 4px;
    font-size: 12px;
    line-height: 16px;
    letter-spacing: -0.06px;
    color: #4a4a4a;
  }
  .details.disabled {
    color: #a6a6a6;
  }
  .details :global(a) {
    color: currentColor;
    text-decoration: underline;
  }
  .secondary {
    margin-inline-start: 24px;
    min-inline-size: 0;
  }

  /* Touch devices on small screens: Polaris enlarges the controls */
  @media not ((min-width: 48rem) or (pointer: fine)) {
    .choice {
      padding-block: 12px;
    }
    input.radio[type='radio'],
    input.radio[type='radio']:checked:not(:disabled),
    input.cb[type='checkbox'],
    .box,
    input.cb[type='checkbox'].checked:not(.disabled) + .box,
    .icon-checked {
      inline-size: 20px;
      block-size: 20px;
      margin: 0;
    }
    .details,
    .secondary {
      margin-inline-start: 28px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    input.radio[type='radio']::after,
    .box {
      transition: none;
    }
    input.radio[type='radio']:checked::after {
      animation: none;
    }
    .icon-checked .path-checked {
      animation-duration: 0ms;
    }
  }

  @media (forced-colors: active) {
    input.radio[type='radio'],
    .box {
      border: 2px solid transparent;
    }
    input.radio[type='radio']:checked::after {
      border: 2px solid transparent;
    }
    .icon-checked path {
      stroke: canvastext;
    }
    .icon-checked {
      filter: none;
    }
  }
  input.cb[type='checkbox'].disabled + .box .icon-checked path {
    stroke: #fff;
  }
</style>
