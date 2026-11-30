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
      >{:else}<Icon type="person" />{/if}{/if}
</span>

<style>
  @reference 'tailwindcss';
  .frame {
    @apply inline-flex shrink-0 items-center justify-center bg-[#f1f1f1] text-[#616161];
    inline-size: var(--size);
    block-size: var(--size);
    border-radius: 50%;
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
    font-size: calc(var(--size) * 0.32);
    font-weight: 600;
    line-height: 1;
  }
</style>
