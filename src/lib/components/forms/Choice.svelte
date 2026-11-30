<script lang="ts">
  import { getContext, onMount, type Snippet } from 'svelte';
  import { CHOICES, type ChoiceContext } from './choice-context';
  import type { BaseProps } from './props';
  const generatedId = $props.id();
  let {
    id = generatedId,
    value,
    label,
    children,
    details,
    disabled = false,
    accessibilityLabel,
    selected = $bindable(false),
    defaultSelected = false,
    secondaryContent,
  }: BaseProps & {
    value: string;
    children?: Snippet;
    selected?: boolean;
    defaultSelected?: boolean;
    secondaryContent?: Snippet;
  } = $props();
  const group = getContext<ChoiceContext | undefined>(CHOICES);
  onMount(() => {
    if (selected || defaultSelected) group?.register(value);
  });
  const checked = $derived(group ? group.values.includes(value) : selected);
</script>

<div>
  <label for={id} class:disabled
    ><input
      {id}
      type={group?.multiple ? 'checkbox' : 'radio'}
      name={group?.name}
      {value}
      disabled={disabled || group?.disabled}
      {checked}
      aria-label={accessibilityLabel}
      aria-describedby={details ? `${id}-details` : undefined}
      onchange={(e) => {
        selected = e.currentTarget.checked;
        group?.choose(value, selected, e);
      }}
    /><span
      >{#if children}{@render children()}{:else if typeof label === 'string'}{label}{:else if label}{@render label()}{/if}</span
    >{@render secondaryContent?.()}</label
  >
  {#if details}<div id={`${id}-details`} class="details">
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>{/if}
</div>

<style>
  @reference 'tailwindcss';
  label {
    @apply flex gap-2 items-center cursor-pointer text-sm text-zinc-900;
  }
  input {
    @apply size-4 accent-zinc-900;
  }
  input:focus-visible {
    @apply outline-2 outline-offset-2 outline-blue-600;
  }
  .details {
    @apply text-xs text-zinc-600 ml-6 mt-1;
  }
  .disabled {
    @apply opacity-50;
  }
</style>
