<script lang="ts">
  import { setContext, type Snippet } from 'svelte';
  import { CHOICES, type ChoiceContext } from './choice-context';
  import { resetControl, type BaseProps } from './props';
  import Choice from './Choice.svelte';
  import type { Component } from 'svelte';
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
    variant = 'auto',
    required = false,
    values = $bindable([]),
    value = $bindable(''),
    options = [],
    children,
    checkIcon,
    onchange,
    oninput,
  }: BaseProps & {
    multiple?: boolean;
    variant?: 'auto' | 'card';
    values?: string[];
    value?: string;
    options?: {
      value: string;
      label: string;
      disabled?: boolean;
      details?: string;
      image?: string;
      icon?: Component<any>;
    }[];
    children?: Snippet;
    checkIcon?: Snippet<[{ value: string; selected: boolean; disabled: boolean }]>;
    onchange?: (e: Event) => void;
    oninput?: (e: Event) => void;
  } = $props();
  // svelte-ignore state_referenced_locally
  const initial = [...values];
  // svelte-ignore state_referenced_locally
  const initialValue = value;
  const defaultValues: string[] = [];
  const hasInitialSelection = initial.length > 0 || !!initialValue;
  setContext<ChoiceContext>(CHOICES, {
    get variant() {
      return variant;
    },
    get required() {
      return required;
    },
    get multiple() {
      return multiple;
    },
    get describedBy() {
      return error || details ? `${id}-details` : undefined;
    },
    get name() {
      return name;
    },
    get disabled() {
      return disabled;
    },
    get error() {
      return !!error;
    },
    get values() {
      return values.length ? values : value ? [value] : [];
    },
    choose(v, checked, e) {
      if (disabled) return;
      const current = values.length ? values : value ? [value] : [];
      values = multiple
        ? checked
          ? [...current.filter((x) => x !== v), v]
          : current.filter((x) => x !== v)
        : [v];
      value = multiple ? '' : v;
      oninput?.(e);
      onchange?.(e);
    },
    register(v) {
      if (!defaultValues.includes(v)) defaultValues.push(v);
      if (hasInitialSelection || values.includes(v) || (!multiple && values.length)) return;
      values = multiple ? [...values, v] : [v];
    },
  });

  /* Polaris shows one line under the list: the error replaces details. */
  const message = $derived(error || details);
</script>

<fieldset
  role={multiple ? undefined : 'radiogroup'}
  aria-invalid={!multiple && error ? true : undefined}
  {id}
  {disabled}
  class="choice-list"
  data-variant={variant}
  class:disabled
  use:resetControl={() => {
    values = hasInitialSelection
      ? [...initial]
      : multiple
        ? [...defaultValues]
        : defaultValues.slice(0, 1);
    value = initialValue;
  }}
  aria-labelledby={label ? `${id}-label` : undefined}
  aria-describedby={message ? `${id}-details` : undefined}
>
  {#if label}
    <div
      id={`${id}-label`}
      class="choice-list-label"
      class:exclusive={labelAccessibilityVisibility === 'exclusive'}
    >
      {#if typeof label === 'string'}{label}{:else}{@render label()}{/if}
      {#if required}<span class="required" aria-hidden="true">*</span>{/if}
    </div>
  {/if}

  {#each options as option (option.value)}
    <Choice
      value={option.value}
      label={option.label}
      disabled={option.disabled}
      details={option.details}
      image={option.image}
      icon={option.icon}
      {checkIcon}
    />
  {/each}
  {@render children?.()}

  {#if message}
    <div
      id={`${id}-details`}
      class="field-details"
      class:is-error={!!error}
      class:is-disabled={disabled}
      aria-live={error ? 'polite' : undefined}
    >
      {#if error}
        <span class="field-details-icon" aria-hidden="true">
          <svg viewBox="0 0 16 16"
            ><circle cx="8" cy="7.999" r="6.25" /><path d="M8 8.246v-3.496" /><circle
              cx="8"
              cy="11"
              r="1"
              fill="currentColor"
              stroke="none"
            /></svg
          >
        </span>
        {#if typeof error === 'string'}{error}{:else}{@render error()}{/if}
      {:else if typeof details === 'string'}{details}{:else if details}{@render details()}{/if}
    </div>
  {/if}
</fieldset>

<style>
  .required {
    color: #b42318;
  }
  @reference 'tailwindcss';

  /* Values measured from Polaris `s-choice-list` (polaris-2.0.js, App Home admin). */
  .choice-list {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    font-weight: 400;
    color: #101010;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .choice-list[data-variant='card'] {
    gap: 12px;
  }
  .choice-list[data-variant='card'] .choice-list-label {
    margin-block-end: -8px;
  }
  .choice-list.disabled {
    color: #a6a6a6;
  }

  .choice-list-label {
    margin-block-end: 4px;
    padding: 0;
    font-size: 13px;
    line-height: 20px;
    font-weight: 500;
  }
  .exclusive {
    @apply sr-only;
  }

  .field-details {
    display: flex;
    align-items: flex-start;
    gap: 2px;
    padding-block: 4px;
    font-size: 12px;
    line-height: 16px;
    letter-spacing: -0.06px;
    color: #4a4a4a;
  }
  .field-details.is-error {
    color: #d80000;
  }
  .field-details.is-disabled {
    color: #a6a6a6;
  }
  .field-details :global(a) {
    color: currentColor;
    text-decoration: underline;
  }
  .field-details-icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 16px;
  }
  .field-details-icon svg {
    inline-size: 12px;
    block-size: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  @media not ((min-width: 48rem) or (pointer: fine)) {
    .field-details {
      margin-inline-start: 2px;
    }
  }
</style>
