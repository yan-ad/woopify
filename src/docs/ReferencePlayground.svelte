<script lang="ts">
  import { untrack } from 'svelte';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import PreviewTree from './PreviewTree.svelte';
  import {
    getDefinition,
    propsFor,
    childrenFor,
    previewMarkup,
    type PreviewNode,
  } from './playground-model';
  import { exampleSource } from './example-source';
  import { Button, Checkbox, Choice, Select, TextField, NumberField, Icon } from '../lib/index';
  import { editTable, tableParts, nodeText } from './table-editor';
  let {
    name,
    compact = false,
    oncode,
  }: { name: string; compact?: boolean; oncode?: (code: string) => void } = $props();
  const id = $props.id();
  const overlayId = `${id}-subject`;
  function scopeTarget(node: PreviewNode | string): PreviewNode | string {
    if (typeof node === 'string') return node;
    const props = { ...node.props };
    for (const key of ['id', 'commandFor', 'interestFor']) {
      if (props[key] === 'subject') props[key] = overlayId;
    }
    return { ...node, props, children: node.children.map(scopeTarget) };
  }
  const definition = $derived(getDefinition(name));
  let values = $state<Record<string, unknown>>({});
  let custom = $state<Record<string, string>>({});
  let tableNodes = $state<(PreviewNode | string)[]>([]);
  const table = $derived(tableParts(tableNodes));
  function updateTable(action: Parameters<typeof editTable>[1], row = 0, column = 0, text = '') {
    tableNodes = editTable($state.snapshot(tableNodes), action, row, column, text);
  }
  let open = $state(false);
  let selection = $state<string[]>([]);
  $effect(() => {
    const def = definition;
    untrack(() => {
      values = Object.fromEntries(
        def.controls.map((c) => [c.property!, c.kind === 'checkbox' ? c.checked : c.value]),
      );
      custom = {};
      tableNodes = structuredClone(def.children);
      open = false;
      selection = (def.props.values as string[] | undefined) ?? [];
    });
  });
  const previewProps = $derived(
    propsFor(
      definition,
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => [
          key,
          value === '__custom__' ? (custom[key] ?? '') : value,
        ]),
      ),
    ),
  );
  const children = $derived(name === 'Table' ? tableNodes : childrenFor(definition, values));
  const previewChildren = $derived(
    children.map((child) =>
      typeof child !== 'string' && child.name === 'Choice'
        ? {
            ...child,
            props: { ...child.props, selected: selection.includes(String(child.props.value)) },
          }
        : child,
    ),
  );
  const triggerLabel = $derived(
    String(
      values['trigger-label'] ??
        (name === 'Modal'
          ? 'View product details'
          : name === 'Popover'
            ? 'View inventory'
            : name === 'Tooltip'
              ? 'Save status'
              : 'More actions'),
    ),
  );
  const triggerNode = $derived({
    name: 'Button',
    props: {},
    children: [triggerLabel],
    slot: 'trigger',
  } satisfies PreviewNode);
  const source = $derived(
    ['Modal', 'Popover', 'Menu'].includes(name)
      ? exampleSource([
          {
            name: 'Button',
            props:
              name === 'Menu'
                ? { commandFor: 'subject' }
                : { commandFor: 'subject', command: '--show' },
            children: [triggerLabel],
          },
          { name, props: { ...previewProps, id: 'subject' }, children: previewChildren },
        ])
      : previewMarkup(
          name,
          name === 'ChoiceList'
            ? { ...previewProps, values: selection }
            : name === 'Menu'
              ? { ...previewProps, label: triggerLabel }
              : previewProps,
          name === 'Tooltip' ? [...previewChildren, triggerNode] : previewChildren,
        ),
  );
  $effect(() => {
    oncode?.(source);
  });
  function change(key: string, value: unknown) {
    values = { ...values, [key]: value };
  }
</script>

<PlaygroundFrame
  centered={['ButtonGroup', 'ColorPicker', 'OrderedList', 'UnorderedList'].includes(name)}
  code={source}
  copyCode={source}
  {compact}
  previewWidth={name === 'FilterBar' || (name === 'Button' && values.inlineSize === 'fill')
    ? '100%'
    : `${Math.max(100, Math.min(1000, Number(values['preview-width'] ?? definition.width)))}px`}
  title="Properties"
  onreset={() => {
    values = Object.fromEntries(
      definition.controls.map((control) => [
        control.property!,
        control.kind === 'checkbox' ? control.checked : control.value,
      ]),
    );
    custom = {};
    tableNodes = structuredClone(definition.children);
    selection = (definition.props.values as string[] | undefined) ?? [];
    open = false;
  }}
>
  <svelte:boundary>
    {#if name === 'Modal' || name === 'Popover' || name === 'Menu'}<Button
        commandFor={overlayId}
        command={name === 'Menu' ? '--auto' : '--show'}>{triggerLabel}</Button
      >{/if}
    <PreviewTree
      node={{
        name,
        props: {
          ...previewProps,

          ...(name === 'ChoiceList'
            ? {
                values: selection,
                onchange: (event: Event) => {
                  const target = event.target as HTMLInputElement;
                  if (target.type === 'radio') selection = [target.value];
                  else
                    selection = target.checked
                      ? [...selection, target.value]
                      : selection.filter((value) => value !== target.value);
                },
              }
            : {}),
          ...(['Modal', 'Popover', 'Menu'].includes(name)
            ? { id: overlayId, open, onhide: () => (open = false) }
            : {}),
        },
        children: ['Modal', 'Popover', 'Menu'].includes(name)
          ? previewChildren.map(scopeTarget)
          : name === 'Tooltip'
            ? [...previewChildren, triggerNode]
            : previewChildren,
      }}
      onchange={change}
    />
    {#snippet failed(_error, reset)}<p role="alert">
        This combination is not supported by the local implementation.
      </p>
      <button
        type="button"
        onclick={() => {
          values = {};
          reset();
        }}>Reset preview</button
      >{/snippet}
  </svelte:boundary>
  {#snippet properties()}
    {#if !definition.captured}<p role="status">
        Reference unavailable. Showing local defaults.
      </p>{/if}
    {#each definition.controls.filter((control) => name !== 'Table' || !control.property?.startsWith('table-header-')) as control, index}
      {@const key = control.property!}
      {@const controlId = `${id}-${index}`}
      {@const controlLabel = control.label + (!control.supported ? ' (unsupported)' : '')}
      {@const disabled = !control.supported || control.disabled}
      {#if key === 'choice-selection'}
        {@const choice = previewChildren.filter(
          (child) => typeof child !== 'string' && child.name === 'Choice',
        )[
          definition.controls.slice(0, index).filter((c) => c.property === 'choice-selection')
            .length
        ]}
        {#if choice && typeof choice !== 'string'}
          {#if values.multiple}
            <Checkbox
              label={control.label}
              checked={selection.includes(String(choice.props.value))}
              onchange={(e) => {
                const value = String(choice.props.value);
                selection = (e.target as HTMLInputElement).checked
                  ? [...selection, value]
                  : selection.filter((item) => item !== value);
              }}
            />
          {:else}
            <div onchange={() => (selection = [String(choice.props.value)])}>
              <Choice
                value={String(choice.props.value)}
                label={control.label}
                selected={selection.includes(String(choice.props.value))}
              />
            </div>
          {/if}
        {/if}
      {:else if control.kind === 'checkbox'}
        <Checkbox
          id={controlId}
          label={controlLabel}
          checked={Boolean(values[key])}
          {disabled}
          onchange={(e) => change(key, (e.target as HTMLInputElement).checked)}
        />
      {:else if control.kind === 'select'}
        <Select
          id={controlId}
          label={controlLabel}
          value={String(values[key] ?? '')}
          {disabled}
          options={control.options.map((option) => ({
            value: option.value,
            label: option.label || option.value || '(none)',
            disabled: option.disabled,
          }))}
          onchange={(e) => change(key, (e.target as HTMLSelectElement).value)}
        />
        {#if values[key] === '__custom__'}
          <TextField
            label={`Custom ${control.label}`}
            value={custom[key] ?? ''}
            oninput={(e) => (custom = { ...custom, [key]: (e.target as HTMLInputElement).value })}
          />
        {/if}
      {:else if control.kind === 'number'}
        <NumberField
          id={controlId}
          label={controlLabel}
          value={String(values[key] ?? '')}
          min={control.min ?? undefined}
          max={control.max ?? undefined}
          step={control.step === 'any' ? 'any' : control.step ? Number(control.step) : undefined}
          {disabled}
          oninput={(e) => change(key, (e.target as HTMLInputElement).value)}
        />
      {:else}
        <TextField
          id={controlId}
          label={controlLabel}
          value={String(values[key] ?? '')}
          {disabled}
          oninput={(e) => change(key, (e.target as HTMLInputElement).value)}
        />
      {/if}
    {/each}
    {#if name === 'Table'}
      <section class="table-editor" aria-label="Table content">
        <h4>Table content</h4>
        <p>Columns <span>{table.headers.length}</span></p>
        {#each table.headers as header, column}
          <div class="editor-line">
            <TextField
              label={`Header ${column + 1}`}
              value={nodeText(header)}
              oninput={(e) =>
                updateTable('header', 0, column, (e.target as HTMLInputElement).value)}
            />
            <Button
              accessibilityLabel={`Remove column ${column + 1}`}
              variant="tertiary"
              disabled={table.headers.length <= 1}
              onclick={() => updateTable('remove-column', 0, column)}><Icon type="delete" /></Button
            >
          </div>
        {/each}
        <Button variant="tertiary" onclick={() => updateTable('add-column')}
          ><Icon type="plus" />Add column</Button
        >
        <p>Rows <span>{table.rows.length}</span></p>
        {#each table.rows as row, rowIndex}
          <section class="row-editor" aria-label={`Row ${rowIndex + 1}`}>
            <div class="row-heading">
              <h5>Row {rowIndex + 1}</h5>
              <Button
                variant="tertiary"
                accessibilityLabel={`Remove row ${rowIndex + 1}`}
                onclick={() => updateTable('remove-row', rowIndex)}><Icon type="delete" /></Button
              >
            </div>
            {#each row.children as cell, column}
              <TextField
                label={`Row ${rowIndex + 1}, ${nodeText(table.headers[column]) || `column ${column + 1}`}`}
                value={nodeText(cell)}
                oninput={(e) =>
                  updateTable('cell', rowIndex, column, (e.target as HTMLInputElement).value)}
              />
            {/each}
          </section>
        {/each}
        <Button variant="tertiary" onclick={() => updateTable('add-row')}
          ><Icon type="plus" />Add row</Button
        >
      </section>
    {/if}
  {/snippet}
</PlaygroundFrame>

<style>
  .table-editor {
    border-top: 1px solid #e3e3e3;
    margin-top: 8px;
    padding-top: 16px;
    display: grid;
    gap: 12px;
  }
  h4,
  h5,
  p {
    margin: 0;
    font-size: 13px;
  }
  p {
    font-weight: 600;
  }
  p span {
    margin-inline-start: 8px;
    font-weight: 400;
    color: #616161;
  }
  .editor-line {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: end;
  }
  .row-editor {
    display: grid;
    gap: 8px;
    padding-block: 8px;
    border-top: 1px solid #ebebeb;
  }
  .row-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>
