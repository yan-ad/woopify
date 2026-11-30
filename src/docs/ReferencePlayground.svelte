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
  import { Button } from '../lib/index';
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
  let open = $state(false);
  let selection = $state<string[]>([]);
  $effect(() => {
    const def = definition;
    untrack(() => {
      values = Object.fromEntries(
        def.controls.map((c) => [c.property!, c.kind === 'checkbox' ? c.checked : c.value]),
      );
      custom = {};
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
  const children = $derived(childrenFor(definition, values));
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
  const source = $derived(
    ['Modal', 'Popover'].includes(name)
      ? exampleSource([
          {
            name: 'Button',
            props: { commandFor: 'subject', command: '--show' },
            children: [name === 'Modal' ? 'View product details' : 'View inventory'],
          },
          { name, props: { ...previewProps, id: 'subject' }, children: previewChildren },
        ])
      : previewMarkup(
          name,
          name === 'ChoiceList' ? { ...previewProps, values: selection } : previewProps,
          previewChildren,
        ),
  );
  const scriptEnd = '</' + 'script>';
  const markup = $derived(
    source.includes(scriptEnd) ? source.slice(source.indexOf(scriptEnd) + 9).trim() : source,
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
  code={markup}
  copyCode={source}
  {compact}
  previewWidth={`${Math.max(100, Math.min(1000, Number(values['preview-width'] ?? definition.width)))}px`}
  title="Properties"
  onreset={() => {
    values = Object.fromEntries(
      definition.controls.map((control) => [
        control.property!,
        control.kind === 'checkbox' ? control.checked : control.value,
      ]),
    );
    custom = {};
    selection = (definition.props.values as string[] | undefined) ?? [];
    open = false;
  }}
>
  <svelte:boundary>
    {#if name === 'Modal' || name === 'Popover'}<Button commandFor={overlayId} command="--show"
        >{name === 'Modal' ? 'View product details' : 'View inventory'}</Button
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
          ...(['Modal', 'Popover'].includes(name)
            ? { id: overlayId, open, onhide: () => (open = false) }
            : {}),
        },
        children: ['Modal', 'Popover'].includes(name)
          ? previewChildren.map(scopeTarget)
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
    {#each definition.controls as control, index}
      {@const key = control.property!}
      {@const controlId = `${id}-${index}`}
      {#if key === 'choice-selection'}
        {@const choice = previewChildren.filter(
          (child) => typeof child !== 'string' && child.name === 'Choice',
        )[
          definition.controls.slice(0, index).filter((c) => c.property === 'choice-selection')
            .length
        ]}
        {#if choice && typeof choice !== 'string'}<label class="boolean"
            ><input
              type={values.multiple ? 'checkbox' : 'radio'}
              name={`${id}-selection`}
              checked={selection.includes(String(choice.props.value))}
              onchange={(e) => {
                const value = String(choice.props.value);
                selection = values.multiple
                  ? e.currentTarget.checked
                    ? [...selection, value]
                    : selection.filter((item) => item !== value)
                  : [value];
              }}
            />{control.label}</label
          >{/if}
      {:else if control.kind === 'checkbox'}
        <label
          class="boolean"
          title={control.supported ? undefined : 'Not supported by the local component'}
          ><input
            type="checkbox"
            checked={Boolean(values[key])}
            disabled={!control.supported || control.disabled}
            onchange={(e) => change(key, e.currentTarget.checked)}
          />{control.label}{!control.supported ? ' (unsupported)' : ''}</label
        >
      {:else}
        <label for={controlId}>{control.label}{!control.supported ? ' (unsupported)' : ''}</label>
        {#if control.kind === 'select'}
          <select
            id={controlId}
            value={String(values[key] ?? '')}
            disabled={!control.supported || control.disabled}
            onchange={(e) => change(key, e.currentTarget.value)}
            >{#each control.options as option}<option
                value={option.value}
                disabled={option.disabled}>{option.label || option.value || '(none)'}</option
              >{/each}</select
          >
          {#if values[key] === '__custom__'}<label for={`${controlId}-custom`}
              >Custom {control.label}</label
            ><input
              id={`${controlId}-custom`}
              value={custom[key] ?? ''}
              oninput={(e) => (custom = { ...custom, [key]: e.currentTarget.value })}
            />{/if}
        {:else}
          <input
            id={controlId}
            type={control.kind === 'number' ? 'number' : 'text'}
            value={String(values[key] ?? '')}
            min={control.min ?? undefined}
            max={control.max ?? undefined}
            step={control.step ?? undefined}
            disabled={!control.supported || control.disabled}
            list={control.options.length ? `${controlId}-options` : undefined}
            oninput={(e) => change(key, e.currentTarget.value)}
          />
          {#if control.options.length}<datalist id={`${controlId}-options`}
              >{#each control.options as option}<option value={option.value}>{option.label}</option
                >{/each}</datalist
            >{/if}
        {/if}
      {/if}
    {/each}
  {/snippet}
</PlaygroundFrame>
