<script lang="ts">
  import { onMount } from 'svelte';
  import type { Component } from 'svelte';
  import type { LockedProps } from '../../types';
  let {
    id,
    accessibilityLabel = 'Loading',
    size = 'base',
  }: LockedProps & {
    id?: string;
    accessibilityLabel?: string;
    size?: 'base' | 'large' | 'large-100';
  } = $props();
  const pixels = $derived(size === 'large-100' ? 44 : size === 'large' ? 32 : 20);
  let reducedMotion = $state(true);
  let Indicator = $state<
    Component<{
      size: number;
      color: string;
      paused: boolean;
      'aria-hidden': 'true';
    }>
  >();
  onMount(() => {
    let active = true;
    void import('@alerix/m3-loading-indicator/svelte')
      .then((module) => {
        if (active) Indicator = module.default;
      })
      .catch(() => {}); // Keep a visible, accessible fallback if the chunk cannot load.
    const dispose = () => {
      active = false;
    };
    if (!window.matchMedia) return dispose;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => (reducedMotion = preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => {
      dispose();
      preference.removeEventListener('change', update);
    };
  });
</script>

<span
  {id}
  role="status"
  aria-label={accessibilityLabel}
  data-size={size}
  style:width="{pixels}px"
  style:height="{pixels}px"
>
  {#if Indicator}<Indicator
      size={pixels}
      color="currentColor"
      paused={reducedMotion}
      aria-hidden="true"
    />{:else}<span class="fallback" aria-hidden="true"></span>{/if}
</span>

<style>
  span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--woopify-spinner-color, var(--woopify-primary, #101010));
  }
  .fallback {
    width: 70%;
    height: 70%;
    box-sizing: border-box;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
  }
</style>
