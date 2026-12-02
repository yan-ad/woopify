<script lang="ts">
  import { tick, type Component } from 'svelte';
  import * as library from '../lib/index';
  import type { PreviewNode } from './playground-model';
  import PreviewTree from './PreviewTree.svelte';
  import Button from '../lib/components/actions/Button.svelte';
  let { node, onchange }: { node: PreviewNode; onchange?: (key: string, value: unknown) => void } =
    $props();
  const registry = library as unknown as Record<string, Component<Record<string, unknown>>>;
  const Current = $derived(registry[node.name]);
  function changed(event: Event) {
    if (event.type === 'change' && typeof node.props.onchange === 'function')
      node.props.onchange(event);
    if (!onchange) return;
    const target = event.target;
    if (node.name === 'Select' && node.props.multiple && target instanceof HTMLSelectElement) {
      onchange?.(
        'values',
        Array.from(target.selectedOptions, (option) => option.value),
      );
      return;
    }
    if (node.name === 'Combobox') {
      if (event.type === 'change' && target instanceof HTMLInputElement) {
        const selected = target
          .closest('.field')
          ?.querySelector<HTMLInputElement>('input[type=hidden]');
        if (selected) void tick().then(() => onchange?.('value', selected.value));
      }
      return;
    }
    if (node.name === 'ColorPicker' && target instanceof HTMLElement) {
      const input = target
        .closest('.picker')
        ?.querySelector<HTMLInputElement>('input[type="hidden"]');
      if (input) void tick().then(() => onchange?.('value', input.value));
      return;
    }
    if (target instanceof HTMLInputElement)
      onchange(
        target.type === 'checkbox' ? 'checked' : 'value',
        target.type === 'checkbox' ? target.checked : target.value,
      );
    else if (target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)
      onchange('value', target.value);
  }
</script>

{#snippet nodes(items: (PreviewNode | string)[])}
  {#each items as child}{#if typeof child === 'string'}{child}{:else}<PreviewTree
        node={child}
      />{/if}{/each}
{/snippet}
{#if node.name === 'Icon' && !node.children.length}
  <library.Icon {...node.props} />
{:else if node.name === 'Button' && !node.children.length}
  <Button {...node.props} />
{:else if Current}
  <Current
    {...node.props}
    {...node.name === 'EmptyState' ? { subheading: renderSubheading } : {}}
    {...node.name === 'Tooltip' &&
    !node.props.id &&
    !node.children.some((child) => typeof child !== 'string' && child.slot === 'trigger')
      ? { trigger: tooltipTrigger }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'graphic')
      ? { graphic: renderGraphic }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'primaryAction')
      ? { primaryAction: renderPrimary }
      : {}}
    {...node.children.some(
      (child) => typeof child !== 'string' && child.slot === 'secondaryActions',
    )
      ? { secondaryActions: renderSecondary }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'accessory')
      ? { accessory: renderAccessory }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'filters')
      ? { filters: renderFilters }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'supplemental')
      ? { supplemental: renderSupplemental }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'trigger')
      ? { trigger: renderTrigger }
      : {}}
    {...node.children.some((child) => typeof child !== 'string' && child.slot === 'menuAction')
      ? { menuAction: renderMenuAction }
      : {}}
    oninput={changed}
    onchange={node.name === 'FilterBar'
      ? (values: unknown) => onchange?.('values', values)
      : changed}
  >
    {@render nodes(node.children.filter((child) => typeof child === 'string' || !child.slot))}
  </Current>
{/if}

{#snippet renderSubheading()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'subheading'),
  )}{/snippet}

{#snippet tooltipTrigger()}<Button>Save status</Button>{/snippet}

{#snippet renderGraphic()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'graphic'),
  )}{/snippet}

{#snippet renderPrimary()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'primaryAction'),
  )}{/snippet}

{#snippet renderSecondary()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'secondaryActions'),
  )}{/snippet}

{#snippet renderAccessory()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'accessory'),
  )}{/snippet}

{#snippet renderFilters()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'filters'),
  )}{/snippet}

{#snippet renderSupplemental()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'supplemental'),
  )}{/snippet}

{#snippet renderTrigger()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'trigger'),
  )}{/snippet}

{#snippet renderMenuAction()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'menuAction'),
  )}{/snippet}
