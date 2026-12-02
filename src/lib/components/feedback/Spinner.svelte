<script lang="ts">
  import { onMount } from 'svelte';
  import M3LoadingIndicator from '@alerix/m3-loading-indicator/svelte';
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
  onMount(() => {
    if (!window.matchMedia) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => (reducedMotion = preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  });
</script>

<span {id} role="status" aria-label={accessibilityLabel} data-size={size}>
  <M3LoadingIndicator
    size={pixels}
    color="currentColor"
    paused={reducedMotion}
    aria-hidden="true"
  />
</span>

<style>
  span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--woopify-spinner-color, var(--woopify-primary, #101010));
  }
</style>
