<script lang="ts">
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  let {
    text,
    separator = false,
    animate = false,
  }: { text: string; separator?: boolean; animate?: boolean } = $props();
  function motion(outgoing = false) {
    const enabled =
      animate &&
      typeof Element.prototype.animate === 'function' &&
      !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!enabled) return { duration: 0 };
    return {
      x: separator ? -8 : 0,
      y: separator ? 0 : outgoing ? -16 : 16,
      duration: enabled ? 200 : 0,
      easing: cubicOut,
    };
  }
  function swapIn(node: Element) {
    const options = motion();
    return options.duration ? fly(node, options) : { duration: 0 };
  }
  function swapOut(node: Element) {
    const options = motion(true);
    return options.duration ? fly(node, options) : { duration: 0 };
  }
</script>

<span class="breadcrumb-text" aria-label={text}>
  <span class="swap" aria-hidden="true">
    {#key text}<span class="glyph" in:swapIn out:swapOut>{text}</span>{/key}
  </span>
</span>

<style>
  .breadcrumb-text {
    display: inline-grid;
    vertical-align: bottom;
    overflow: clip;
  }
  .swap {
    display: grid;
  }
  .glyph {
    grid-area: 1 / 1;
    display: inline-block;
    white-space: pre-wrap;
  }
</style>
