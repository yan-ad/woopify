<script lang="ts">
  import { onMount } from 'svelte';
  import type { LockedProps } from '../../types';
  import type { MediaSize } from './content';
  import Icon from './Icon.svelte';
  interface Props extends LockedProps {
    id?: string;
    alt?: string;
    src?: string;
    size?: MediaSize;
    initials?: string;
    loading?: 'eager' | 'lazy';
    onload?: (event: Event) => void;
    onerror?: (event: Event) => void;
  }
  let {
    id,
    alt = '',
    src,
    size = 'base',
    initials,
    loading = 'eager',
    onload,
    onerror,
  }: Props = $props();
  const avatarSizes: Record<MediaSize, string> = {
    'small-200': '20px',
    'small-100': '20px',
    small: '24px',
    base: '28px',
    large: '32px',
    'large-100': '36px',
    'large-200': '40px',
  };
  const palette = [
    ['#ffd600', '#3d3100'],
    ['#652cff', '#ffffff'],
    ['#c923a4', '#ffffff'],
    ['#007f70', '#ffffff'],
    ['#005bd3', '#ffffff'],
    ['#b54b00', '#ffffff'],
  ];
  let colors = $state(palette[1]);
  onMount(() => {
    colors = palette[Math.floor(Math.random() * palette.length)];
  });
  let failed = $state(false);
  $effect(() => {
    // Track source changes so a replacement image can retry after an error.
    // oxlint-disable-next-line no-unused-expressions
    src;
    failed = false;
  });
</script>

<span
  {id}
  class="frame"
  style:--size={avatarSizes[size]}
  style:--avatar-background={colors[0]}
  style:--avatar-foreground={colors[1]}
  role={!src || failed ? (alt ? 'img' : undefined) : undefined}
  aria-label={!src || failed ? alt || undefined : undefined}
  aria-hidden={(!src || failed) && !alt ? true : undefined}
>
  {#if src && !failed}<img
      {src}
      {alt}
      {loading}
      {onload}
      onerror={(event) => {
        failed = true;
        onerror?.(event);
      }}
    />{:else}{#if initials}<span class="initials"
        >{Array.from(initials).slice(0, 2).join('').toUpperCase()}</span
      >{:else}<span class="fallback"><Icon type="person" /></span>{/if}{/if}
</span>

<style>
  @reference 'tailwindcss';
  .frame {
    @apply inline-flex shrink-0 items-center justify-center;
    background: var(--avatar-background);
    color: var(--avatar-foreground);
    inline-size: var(--size);
    block-size: var(--size);
    border-radius: clamp(6px, 30%, 12px);
    border-radius: clamp(6px, round(30%, 2px), 12px);
    overflow: clip;
    box-sizing: border-box;
    vertical-align: middle;
  }
  img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  .initials {
    font-size: calc(var(--size) * 0.4);
    font-weight: 400;
    line-height: 1;
  }
  .fallback :global(> span) {
    color: inherit !important;
  }
  .fallback {
    display: flex;
  }
</style>
