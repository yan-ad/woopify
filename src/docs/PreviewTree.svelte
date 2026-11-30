<script lang="ts">
  import type { Component } from 'svelte';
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
{#if Current}
  <Current
    {...node.props}
    {...node.name === 'EmptyState' ? { subheading: renderSubheading } : {}}
    {...node.name === 'Tooltip' ? { trigger: tooltipTrigger } : {}}
    oninput={changed}
    onchange={changed}
  >
    {@render nodes(node.children.filter((child) => typeof child === 'string' || !child.slot))}
    {#snippet primaryAction()}{@render nodes(
        node.children.filter(
          (child) => typeof child !== 'string' && child.slot === 'primaryAction',
        ),
      )}{/snippet}

    {#snippet secondaryActions()}{@render nodes(
        node.children.filter(
          (child) => typeof child !== 'string' && child.slot === 'secondaryActions',
        ),
      )}{/snippet}
    {#snippet graphic()}{@render nodes(
        node.children.filter((child) => typeof child !== 'string' && child.slot === 'graphic'),
      )}{/snippet}
    {#snippet accessory()}{@render nodes(
        node.children.filter((child) => typeof child !== 'string' && child.slot === 'accessory'),
      )}{/snippet}
  </Current>
{/if}

{#snippet renderSubheading()}{@render nodes(
    node.children.filter((child) => typeof child !== 'string' && child.slot === 'subheading'),
  )}{/snippet}

{#snippet tooltipTrigger()}<Button>Save status</Button>{/snippet}
