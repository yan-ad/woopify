<script lang="ts">
  import { onMount } from 'svelte';
  import type { TransitionConfig } from 'svelte/transition';
  let { start, end }: { start: number; end: number } = $props();
  let animate = $state(false);
  onMount(() => {
    animate =
      typeof Element.prototype.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  function roll(_node: Element): TransitionConfig {
    const reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      duration: reduced || !('animate' in _node) ? 0 : 180,
      css: (t, u) => `opacity:${t};transform:translateY(${u * 100}%)`,
    };
  }
  function leave(_node: Element): TransitionConfig {
    const reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      duration: reduced || !('animate' in _node) ? 0 : 180,
      css: (t, u) => `opacity:${t};transform:translateY(${-u * 100}%)`,
    };
  }
  const digits = $derived(
    `${String(start).padStart(3, ' ')}–${String(end).padEnd(3, ' ')}`.split(''),
  );
</script>

<span class="page-range" aria-label={`${start}–${end}`} role="status" aria-live="polite">
  <span class="digits" aria-hidden="true"
    >{#each digits as digit}<span class="slot"
        >{#if animate}{#key digit}<span class="digit" in:roll out:leave>{digit}</span
            >{/key}{:else}<span class="digit">{digit}</span>{/if}</span
      >{/each}</span
  >
</span>

<style>
  .page-range {
    display: inline-flex;
    color: #616161;
    font-size: 12px;
    line-height: 20px;
    font-variant-numeric: tabular-nums;
  }
  .digits {
    display: inline-flex;
  }
  .slot {
    display: inline-block;
    position: relative;
    width: 1ch;
    height: 20px;
    overflow: hidden;
  }
  .digit {
    position: absolute;
    inset: 0;
    white-space: pre;
  }
</style>
