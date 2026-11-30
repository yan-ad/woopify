<script lang="ts">
  import type { LockedProps } from '../../types';
  import { type MediaSize, thumbnailSizes } from './content';
  import Icon from './Icon.svelte';
  interface Props extends LockedProps {
    id?: string;
    alt?: string;
    src?: string;
    size?: Exclude<MediaSize, 'large-200'>;
    loading?: 'eager' | 'lazy';
    onload?: (event: Event) => void;
    onerror?: (event: Event) => void;
  }
  let { id, alt = '', src, size = 'base', loading = 'eager', onload, onerror }: Props = $props();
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
  class:fallback={!src || failed}
  style:--size={thumbnailSizes[size]}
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
    />{:else}<Icon type="image" />{/if}
</span>

<style>
  @reference 'tailwindcss';
  .frame {
    @apply inline-flex shrink-0 items-center justify-center text-[#101010];
    inline-size: var(--size);
    block-size: var(--size);
    border-radius: clamp(6px, 25%, 12px);
    border-radius: clamp(6px, round(25%, 2px), 12px);
    overflow: clip;
    box-sizing: border-box;
    vertical-align: middle;
  }
  .fallback {
    background: #f1f1f1;
  }
  img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }
</style>
