<script lang="ts">
  import { onMount } from 'svelte';
  let top = $state(0);
  onMount(() => {
    const update = () => {
      top = Math.max(0, document.getElementById('wpadminbar')?.getBoundingClientRect().bottom ?? 0);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
    const toolbar = document.getElementById('wpadminbar');
    if (toolbar) observer?.observe(toolbar);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  });
</script>

<div class="woopify-loading" role="progressbar" aria-label="Loading" style:top={`${top}px`}>
  <span></span>
</div>

<style>
  .woopify-loading {
    position: fixed;
    inset-inline: 0;
    block-size: 3px;
    z-index: 100001;
    pointer-events: none;
    overflow: clip;
    background: color-mix(in srgb, var(--woopify-primary, #101010) 12%, transparent);
  }
  span {
    display: block;
    inline-size: 35%;
    block-size: 100%;
    background: var(--woopify-primary, #101010);
    animation: loading-travel 1.2s ease-in-out infinite;
  }
  @keyframes loading-travel {
    from {
      transform: translateX(-110%);
    }
    to {
      transform: translateX(390%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    span {
      animation: none;
      inline-size: 100%;
    }
  }
  @media (forced-colors: active) {
    .woopify-loading {
      background: Canvas;
    }
    span {
      background: Highlight;
    }
  }
</style>
