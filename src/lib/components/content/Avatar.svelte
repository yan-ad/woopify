<script lang="ts">
  import type { LockedProps } from '../../types';
  import { type MediaSize, mediaSizes } from './content';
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
  style:--size={mediaSizes[size]}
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
    @apply inline-flex shrink-0 items-center justify-center bg-[#5ecb10] text-white;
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
