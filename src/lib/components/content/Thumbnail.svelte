<script lang="ts">
  import type { LockedProps } from '../../types';
  import { type MediaSize, mediaSizes } from './content';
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
    />{:else}<Icon type="image" />{/if}
</span>

<style>
  @reference 'tailwindcss';
  .frame {
    @apply inline-flex shrink-0 items-center justify-center bg-[#f1f1f1] text-[#616161];
    inline-size: var(--size);
    block-size: var(--size);
    border-radius: 8px;
    overflow: clip;
    box-sizing: border-box;
    border: 1px solid #e3e3e3;
    vertical-align: middle;
  }
  img {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
</style>
