<script lang="ts">
  import type { Snippet } from 'svelte';
  import { focusControl } from './focus-control';
  import FieldShell from './FieldShell.svelte';
  import Icon from '../content/Icon.svelte';
  import { resetControl, type BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label,
    labelAccessibilityVisibility,
    accessibilityLabel,
    details,
    error,
    disabled = false,
    required = false,
    name,
    placeholder,
    icon,
    defaultValue = '',
    value = $bindable(defaultValue),
    children,
    options = [],
    onchange,
    oninput,
  }: BaseProps & {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    icon?: string;
    children?: Snippet;
    options?: { value: string; label: string; disabled?: boolean; group?: string }[];
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = value;
  let control: HTMLSelectElement;
</script>

<FieldShell {id} {label} {labelAccessibilityVisibility} {details} {error}>
  <div class="control" class:with-icon={!!icon} use:focusControl={() => control}>
    {#if icon}<span class="icon"><Icon type={icon} /></span>{/if}
    <select
      bind:this={control}
      aria-label={accessibilityLabel}
      use:resetControl={() => (value = initial)}
      {id}
      {name}
      {disabled}
      {required}
      bind:value
      {onchange}
      {oninput}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={[details ? `${id}-details` : '', error ? `${id}-error` : '']
        .filter(Boolean)
        .join(' ') || undefined}
    >
      {#if placeholder}<option value="" disabled>{placeholder}</option>{/if}
      {#each options as option}<option value={option.value} disabled={option.disabled}
          >{option.label}</option
        >{/each}
      {@render children?.()}
    </select>
    <span class="indicator" aria-hidden="true">
      <svg viewBox="0 0 16 16"><path d="m5 5.5 3-2.75 3 2.75M5 10.5l3 2.75 3-2.75" /></svg>
    </span>
  </div>
</FieldShell>

<style>
  @reference 'tailwindcss';
  .control {
    @apply relative;
    border-radius: 12px;
  }
  .icon {
    @apply absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none;
  }
  .with-icon select {
    @apply pl-10;
  }
  select {
    @apply w-full bg-white;
    appearance: none;
    padding: 5px 28px 5px 12px;
    color: inherit;
    border: 0;
    border-radius: 12px;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 0 0 1px #00000021;
    min-height: 32px;
    box-sizing: border-box;
    font: inherit;
  }
  .indicator {
    position: absolute;
    inset-inline-end: 8px;
    top: 5px;
    width: 20px;
    height: 20px;
    display: grid;
    place-items: center;
    pointer-events: none;
    color: #707070;
  }
  .indicator svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  select:focus {
    outline: none;
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #5083f0,
      0 0 0 3px rgb(53 115 246 / 6%),
      0 4px 20px 2px rgb(53 115 246 / 6%),
      inset 0 0 8px 1px rgb(53 115 246 / 5%);
  }
  select:disabled {
    @apply opacity-50 bg-zinc-100;
  }
  select[aria-invalid='true'] {
    box-shadow: inset 0 0 0 1px #e2221a;
  }
  @media (forced-colors: active) {
    select:focus {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }

  select[aria-invalid='true']:focus {
    box-shadow:
      0 2px 3px -1px #0000000a,
      0 3px 4px -1.5px #0000000a,
      0 4px 5px -2px #0000000a,
      0 0 0 1px #ff394b,
      0 0 0 3px rgb(235 0 20 / 8%),
      0 4px 20px 2px rgb(235 0 20 / 6%),
      inset 0 0 8px 1px rgb(216 59 78 / 5%);
  }
</style>
