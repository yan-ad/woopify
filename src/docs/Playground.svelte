<script lang="ts">
  import type { Component, Snippet } from 'svelte';
  import * as library from '../lib/index';
  import ButtonPlayground from './ButtonPlayground.svelte';
  import { defaults, labels, usage } from './examples';
  import {
    Button,
    Box,
    ListItem,
    TableHeaderRow,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
  } from '../lib/index';
  let {
    name,
    oncode,
    compact = false,
  }: { name: string; oncode?: (code: string) => void; compact?: boolean } = $props();
  let json = $state('');
  let previewProps = $state<Record<string, unknown>>({});
  let error = $state('');
  let label = $state('');
  let open = $state(false);
  const registry = library as unknown as Record<string, Component<Record<string, unknown>>>;
  const Current = $derived(registry[name]);
  $effect(() => {
    json = JSON.stringify(defaults[name] ?? {}, null, 2);
    previewProps = { ...defaults[name] };
    label = labels[name] ?? 'Preview content';
    error = '';
    open = false;
  });
  $effect(() => {
    if (name !== 'Button' && name !== 'ButtonGroup') oncode?.(usage(name, previewProps, label));
  });
  const noChildren = [
    'Progress',
    'Spinner',
    'Checkbox',
    'ChoiceList',
    'ColorField',
    'ColorPicker',
    'DateField',
    'DatePicker',
    'DropZone',
    'EmailField',
    'MoneyField',
    'NumberField',
    'PasswordField',
    'SearchField',
    'Select',
    'Switch',
    'TextArea',
    'TextField',
    'URLField',
    'Avatar',
    'Icon',
    'Image',
    'Thumbnail',
    'Divider',
  ];
  function update(value: string) {
    json = value;
    try {
      const parsed = JSON.parse(value);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object')
        throw Error('Props must be a JSON object.');
      if (
        Object.keys(parsed).some(
          (k) =>
            ['class', 'style', 'children', '__proto__', 'constructor', 'prototype'].includes(k) ||
            k.startsWith('on'),
        )
      )
        throw Error('Styling overrides and event handlers are not accepted in this playground.');
      previewProps = parsed;
      error = '';
      open = false;
    } catch (e) {
      error = (e as Error).message;
    }
  }
  function reset() {
    update(JSON.stringify(defaults[name] ?? {}, null, 2));
    label = labels[name] ?? 'Preview content';
  }
</script>

{#if name === 'Button' || name === 'ButtonGroup'}
  <ButtonPlayground {name} {oncode} {compact} />
{:else}
  <div class="playground">
    <div class="canvas" class:compact>
      <svelte:boundary>
        {#if name === 'Modal' || name === 'Popover'}
          <Button variant="primary" onclick={() => (open = !open)}>Open {name.toLowerCase()}</Button
          ><Current {...previewProps} {open} onhide={() => (open = false)}
            >{label}{#snippet primaryAction()}<Button onclick={() => (open = false)}>Done</Button
              >{/snippet}</Current
          >
        {:else if noChildren.includes(name)}<Current {...previewProps} />
        {:else}<Current {...previewProps}>
            {#if name === 'Grid' || name === 'Stack'}<Box padding="base" background="subdued"
                >First item</Box
              ><Box padding="base" background="subdued">Second item</Box>
            {:else if name === 'ButtonGroup'}<Button>Cancel</Button><Button variant="primary"
                >Save changes</Button
              >
            {:else if name === 'Menu'}<Button variant="tertiary">Duplicate product</Button><Button
                variant="tertiary">Archive product</Button
              >
            {:else if name === 'OrderedList' || name === 'UnorderedList'}<ListItem
                >Organic cotton</ListItem
              ><ListItem>Responsibly made</ListItem>
            {:else if name === 'Table'}<TableHeaderRow
                ><TableHeader>Product</TableHeader><TableHeader>Stock</TableHeader></TableHeaderRow
              ><TableBody
                ><TableRow><TableCell>Cotton tee</TableCell><TableCell>128</TableCell></TableRow
                ></TableBody
              >
            {:else}{label}{/if}
            {#snippet trigger()}<Button>What does active mean?</Button>{/snippet}
          </Current>{/if}
        {#snippet failed(err, resetBoundary)}<p role="alert">
            This combination could not be rendered. Check the prop types.
          </p>
          <button
            type="button"
            onclick={() => {
              reset();
              resetBoundary();
            }}>Reset preview</button
          >{/snippet}
      </svelte:boundary>
    </div>
    <div class="editor">
      <div class="editor-heading">
        <h3>Component props</h3>
        <button type="button" onclick={reset}>Reset</button>
      </div>
      <label for="props-editor">Edit JSON to update the preview</label><textarea
        id="props-editor"
        spellcheck="false"
        value={json}
        oninput={(e) => update(e.currentTarget.value)}
        aria-invalid={!!error}
        aria-describedby={error ? 'props-error' : undefined}></textarea>{#if error}<p
          id="props-error"
          role="status"
        >
          {error}
        </p>{/if}{#if !noChildren.includes(name)}<label for="content-editor">Content</label><input
          id="content-editor"
          bind:value={label}
        />{/if}<small>No class or style overrides. Use the component's supported props.</small>
    </div>
  </div>
{/if}

<style>
  @reference 'tailwindcss';
  .playground {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 280px;
    min-height: 280px;
  }
  .canvas {
    padding: 40px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    background: #fafafa;
  }
  .canvas.compact {
    inline-size: min(100%, 320px);
    box-sizing: border-box;
    justify-self: center;
    padding: 16px;
  }
  .canvas > :global(*) {
    max-width: 100%;
  }
  .editor {
    padding: 20px;
    border-inline-start: 1px solid #e3e3e3;
    background: #fff;
  }
  .editor-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  h3 {
    font-size: 13px;
    margin: 0;
  }
  button {
    border: 0;
    background: none;
    color: #006b50;
    cursor: pointer;
    font: inherit;
    font-size: 12px;
  }
  label {
    display: block;
    font-size: 12px;
    color: #616161;
    margin: 12px 0 6px;
  }
  textarea {
    box-sizing: border-box;
    min-height: 180px;
    width: 100%;
    border: 1px solid #b5b5b5;
    border-radius: 6px;
    padding: 10px;
    font:
      12px/1.7 ui-monospace,
      SFMono-Regular,
      monospace;
    resize: vertical;
    color: #303030;
  }
  input {
    box-sizing: border-box;
    width: 100%;
    border: 1px solid #b5b5b5;
    border-radius: 6px;
    padding: 8px;
    font: inherit;
    font-size: 13px;
  }
  small {
    display: block;
    margin-top: 16px;
    color: #616161;
    font-size: 11px;
    line-height: 1.6;
  }
  p {
    font-size: 12px;
    color: #b42318;
  }
  textarea:focus-visible,
  input:focus-visible,
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  @media (max-width: 760px) {
    .playground {
      grid-template-columns: 1fr;
    }
    .editor {
      border-inline-start: 0;
      border-top: 1px solid #e3e3e3;
    }
    .canvas {
      padding: 24px;
    }
  }
</style>
