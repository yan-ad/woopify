<script lang="ts">
  import { setContext, type Snippet } from 'svelte';
  import { CHOICES, type ChoiceContext } from './choice-context';
  import { resetControl, type BaseProps } from './props';
  import Choice from './Choice.svelte';
  const generatedId = $props.id();
  let {
    id = generatedId,
    label,
    labelAccessibilityVisibility = 'visible',
    details,
    error,
    disabled = false,
    name = id,
    multiple = false,
    values = $bindable([]),
    value = $bindable(''),
    options = [],
    children,
    onchange,
    oninput,
  }: BaseProps & {
    multiple?: boolean;
    values?: string[];
    value?: string;
    options?: { value: string; label: string; disabled?: boolean; details?: string }[];
    children?: Snippet;
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = [...values];
  const initialValue = value;
  setContext<ChoiceContext>(CHOICES, {
    get multiple() {
      return multiple;
    },
    get name() {
      return name;
    },
    get disabled() {
      return disabled;
    },
    get values() {
      return values.length ? values : value ? [value] : [];
    },
    choose(v, checked, e) {
      values = multiple
        ? checked
          ? [...values.filter((x) => x !== v), v]
          : values.filter((x) => x !== v)
        : [v];
      value = multiple ? '' : v;
      oninput?.(e);
      onchange?.(e);
    },
    register(v) {
      if (!values.includes(v)) values = multiple ? [...values, v] : [v];
    },
  });
</script>

<fieldset
  {id}
  {disabled}
  use:resetControl={() => {
    values = [...initial];
    value = initialValue;
  }}
  aria-describedby={[details ? `${id}-details` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ') || undefined}
>
  {#if label}<legend class:exclusive={labelAccessibilityVisibility === 'exclusive'}
      >{#if typeof label === 'string'}{label}{:else}{@render label()}{/if}</legend
    >{/if}
  <div class="choices">
    {#each options as option}<Choice
        value={option.value}
        label={option.label}
        disabled={option.disabled}
        details={option.details}
      />{/each}{@render children?.()}
  </div>
  {#if details}<div id={`${id}-details`} class="details">
      {#if typeof details === 'string'}{details}{:else}{@render details()}{/if}
    </div>{/if}
  {#if error}<div id={`${id}-error`} class="error">
      {#if typeof error === 'string'}{error}{:else}{@render error()}{/if}
    </div>{/if}
</fieldset>

<style>
  @reference 'tailwindcss';
  fieldset {
    @apply border-0 p-0 m-0 text-sm text-zinc-900 min-w-0;
  }
  legend {
    @apply font-medium mb-2;
  }
  .choices {
    @apply grid gap-3;
  }
  .details {
    @apply text-xs text-zinc-600 mt-2;
  }
  .error {
    @apply text-xs text-red-700 mt-2;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
