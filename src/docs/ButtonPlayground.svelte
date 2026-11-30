<script lang="ts">
  import { Button, ButtonGroup } from '../lib/index';
  import type { ButtonProps } from '../lib/components/actions/Button.svelte';
  import { icons } from '../lib/components/content/icon-data';

  let {
    name,
    oncode,
    compact = false,
  }: { name: string; oncode?: (code: string) => void; compact?: boolean } = $props();
  const id = $props.id();
  const initial = {
    children: 'Button',
    variant: 'auto',
    disabled: false,
    tone: 'auto',
    icon: '',
    loading: false,
    inlineSize: 'auto',
    href: '',
    type: 'button',
    commandFor: '',
    accessibilityLabel: '',
    command: '--auto',
    target: 'auto',
    interestFor: '',
    download: '',
  } satisfies Omit<ButtonProps, 'children'> & { children: string };
  type Values = {
    [K in keyof typeof initial]: K extends 'children'
      ? string
      : K extends keyof ButtonProps
        ? NonNullable<ButtonProps[K]>
        : never;
  };
  let values = $state<Values>({ ...initial });
  let gap = $state<'base' | 'none'>('base');
  let groupLabel = $state('');
  let secondary = $state('Day\nWeek\nMonth');
  let primary = $state('');
  let copied = $state(false);
  const iconNames = Object.keys(icons).sort();
  const secondaryLabels = $derived(
    secondary
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const options: Partial<Record<keyof typeof initial, readonly string[]>> = {
    variant: ['auto', 'primary', 'secondary', 'tertiary'],
    tone: ['auto', 'neutral', 'critical'],
    inlineSize: ['auto', 'fill', 'fit-content'],
    type: ['button', 'reset', 'submit'],
  };
  const fields = Object.keys(initial) as (keyof typeof initial)[];
  const previewProps = $derived.by(() => {
    const { children: _children, ...props } = values;
    return Object.fromEntries(
      Object.entries(props).filter(([, value]) => value !== ''),
    ) as ButtonProps;
  });
  // Expressions preserve literal braces, quotes and markup in copied Svelte examples.
  const literal = (text: string) => JSON.stringify(text).replaceAll('<', '\\u003c');
  const text = (value: string) => (/[{}<&]/.test(value) ? `{${literal(value)}}` : value);
  const attribute = (key: string, value: string | boolean) =>
    typeof value === 'boolean' ? ` ${key}={${value}}` : ` ${key}={${literal(value)}}`;
  const source = $derived.by(() => {
    if (name === 'ButtonGroup') {
      const attrs =
        (gap !== 'base' ? attribute('gap', gap) : '') +
        (groupLabel ? attribute('accessibilityLabel', groupLabel) : '');
      const actions = secondaryLabels.length
        ? `\n  {#snippet secondaryActions()}\n${secondaryLabels.map((label) => `    <Button>${text(label)}</Button>`).join('\n')}\n  {/snippet}`
        : '';
      const main = primary.trim()
        ? `\n  {#snippet primaryAction()}\n    <Button variant="primary">${text(primary.trim())}</Button>\n  {/snippet}`
        : '';
      return `<script lang="ts">\n  import { Button, ButtonGroup } from '@volaris/svelte';\n</${'script'}>\n\n<ButtonGroup${attrs}>${actions}${main}\n</ButtonGroup>`;
    }
    const attrs = fields
      .filter((key) => key !== 'children' && values[key] !== initial[key])
      .map((key) => attribute(key, values[key]))
      .join('');
    return `<script lang="ts">\n  import { Button } from '@volaris/svelte';\n</${'script'}>\n\n<Button${attrs}>${text(values.children)}</Button>`;
  });
  $effect(() => {
    oncode?.(source);
  });
  function reset() {
    values = { ...initial };
    gap = 'base';
    groupLabel = '';
    secondary = 'Day\nWeek\nMonth';
    primary = '';
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      copied = true;
    } catch {
      copied = false;
    }
  }
</script>

<div class="button-playground">
  <div class="example">
    <div class="canvas" class:compact>
      <div class="preview" class:fill={name === 'Button' && values.inlineSize === 'fill'}>
        {#if name === 'ButtonGroup'}
          <ButtonGroup {gap} accessibilityLabel={groupLabel || undefined}>
            {#snippet secondaryActions()}
              {#each secondaryLabels as label}<Button>{label}</Button>{/each}
            {/snippet}
            {#snippet primaryAction()}
              {#if primary.trim()}<Button variant="primary">{primary.trim()}</Button>{/if}
            {/snippet}
          </ButtonGroup>
        {:else}
          <Button {...previewProps} onclick={(event) => event.preventDefault()}
            >{values.children}</Button
          >
        {/if}
      </div>
    </div>
    <div class="code-bar">
      <span>Svelte</span><button type="button" onclick={copy}
        >{copied ? 'Copied' : 'Copy code'}</button
      >
    </div>
    <pre aria-label="Svelte example"><code>{source}</code></pre>
  </div>
  <aside class="properties" aria-label={`${name} properties`}>
    <div class="heading">
      <h3>Properties</h3>
      <button type="button" onclick={reset}>Reset</button>
    </div>
    {#if name === 'Button'}
      {#each fields as field}
        {#if field === 'disabled' || field === 'loading'}
          <label class="checkbox" for={`${id}-${field}`}
            ><input
              id={`${id}-${field}`}
              type="checkbox"
              bind:checked={values[field]}
            />{field}</label
          >
        {:else}
          <label for={`${id}-${field}`}>{field}</label>
          {#if options[field]}
            <select id={`${id}-${field}`} bind:value={values[field]}
              >{#each options[field] ?? [] as option}<option value={option}>{option}</option
                >{/each}</select
            >
          {:else}
            <input
              id={`${id}-${field}`}
              type="text"
              bind:value={values[field]}
              list={field === 'icon' ? `${id}-icons` : undefined}
              autocomplete="off"
            />
          {/if}
        {/if}
      {/each}
      <datalist id={`${id}-icons`}
        >{#each iconNames as icon}<option value={icon}></option>{/each}</datalist
      >
    {:else}
      <label for={`${id}-gap`}>gap</label><select id={`${id}-gap`} bind:value={gap}
        ><option>base</option><option>none</option></select
      >
      <label for={`${id}-label`}>accessibilityLabel</label><input
        id={`${id}-label`}
        bind:value={groupLabel}
      />
      <label for={`${id}-secondary`}>secondaryActions</label><textarea
        id={`${id}-secondary`}
        rows="4"
        bind:value={secondary}
        aria-describedby={`${id}-slot-hint`}></textarea>
      <small id={`${id}-slot-hint`}>One button label per line.</small>
      <label for={`${id}-primary`}>primaryAction</label><input
        id={`${id}-primary`}
        bind:value={primary}
        placeholder="Optional button label"
      />
      <small>Named content uses native Svelte snippets.</small>
    {/if}
  </aside>
</div>

<style>
  .button-playground {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 230px;
    gap: 12px;
    height: 560px;
    padding: 12px;
    background: #fff;
  }
  .example,
  .properties {
    min-width: 0;
    border: 1px solid #e2e2e5;
    border-radius: 8px;
    box-shadow: 0 1px 3px #00000008;
    overflow: hidden;
  }
  .example {
    display: flex;
    flex-direction: column;
    background: #092f33;
  }
  .canvas {
    flex: 0 0 300px;
    box-sizing: border-box;
    padding: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: white;
    overflow: auto;
  }
  .canvas.compact {
    inline-size: min(100%, 320px);
    align-self: center;
  }
  .preview {
    max-width: 100%;
    min-width: 0;
  }
  .preview.fill {
    width: 100%;
  }
  .code-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    color: #d2e7e6;
    font-size: 12px;
    border-bottom: 1px solid #ffffff16;
  }
  button {
    background: none;
    border: 0;
    font: inherit;
    cursor: pointer;
    color: inherit;
    padding: 2px 0;
    font-size: 12px;
  }
  pre {
    margin: 0;
    padding: 16px;
    overflow: auto;
    color: #c8e6df;
    font:
      12px/1.7 ui-monospace,
      SFMono-Regular,
      monospace;
    tab-size: 2;
  }
  .properties {
    box-sizing: border-box;
    overflow: auto;
    padding: 16px;
    background: #f7f7f8;
    scrollbar-width: thin;
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  h3 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
  }
  .heading button {
    color: #616166;
  }
  label {
    display: block;
    margin: 16px 0 6px;
    color: #45454b;
    font-size: 12px;
    line-height: 18px;
  }
  input:not([type='checkbox']),
  select,
  textarea {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    border: 1px solid #c9c9ce;
    border-radius: 5px;
    background: #fff;
    color: #303035;
    padding: 6px 8px;
    line-height: 1.5;
    font-family: inherit;
    font-size: 12px;
    min-height: 32px;
  }
  textarea {
    resize: vertical;
  }
  .checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 16px 0;
    cursor: pointer;
  }
  input[type='checkbox'] {
    margin: 0;
    width: 15px;
    height: 15px;
    accent-color: #303030;
  }
  small {
    display: block;
    font-size: 11px;
    color: #6d6d74;
    line-height: 1.5;
    margin-top: 6px;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  @media (max-width: 760px) {
    .button-playground {
      grid-template-columns: minmax(0, 1fr);
      height: auto;
    }
    .example {
      height: 540px;
    }
    .properties {
      max-height: 440px;
    }
  }
</style>
