<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import Button from './Button.svelte';
  import Popover from '../overlays/Popover.svelte';
  /** Uses ordinary buttons and native Tab navigation, deliberately not ARIA menu roles. */
  let {
    children,
    id,
    accessibilityLabel = 'More actions',
    label = 'More actions',
    trigger,
    open = $bindable(false),
  }: ChildrenProps & {
    accessibilityLabel?: string;
    label?: string;
    trigger?: Snippet;
    open?: boolean;
  } = $props();
  let items: HTMLDivElement;
  onMount(() => {
    const close = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button,a')) open = false;
    };
    const element = items;
    element.addEventListener('click', close);
    return () => element.removeEventListener('click', close);
  });
  const uid = $props.id();
  const popoverId = $derived(id ?? `menu-${uid}`);
</script>

{#if trigger}{@render trigger()}{:else}<Button
    {accessibilityLabel}
    commandFor={popoverId}
    command="--toggle"
    icon="chevron-down">{label}</Button
  >{/if}
<Popover id={popoverId} bind:open {accessibilityLabel}
  ><div class="items" bind:this={items} role="group" aria-label={accessibilityLabel}>
    {@render children?.()}
  </div></Popover
>

<style>
  @reference 'tailwindcss';
  .items {
    @apply flex min-w-40 flex-col items-stretch gap-1;
  }
</style>
