<script lang="ts">
  import type { LockedProps } from '../../types';
  import { layout, layoutStyles } from '../layout/layout';
  interface Props extends LockedProps {
    id?: string;
    accessibilityRole?: 'img' | 'presentation' | 'none';
    alt?: string;
    aspectRatio?: string;
    inlineSize?: string;
    loading?: 'eager' | 'lazy';
    objectFit?: 'contain' | 'cover';
    sizes?: string;
    src?: string;
    srcSet?: string;
    border?: string;
    borderColor?: 'base' | 'subdued' | 'strong';
    borderRadius?: string;
    borderStyle?: string;
    borderWidth?: string;
    onload?: (event: Event) => void;
    onerror?: (event: Event) => void;
  }
  let {
    id,
    accessibilityRole = 'img',
    alt = '',
    aspectRatio = '1/1',
    inlineSize = 'fill',
    loading = 'eager',
    objectFit = 'contain',
    sizes,
    src,
    srcSet,
    border,
    borderColor,
    borderRadius,
    borderStyle,
    borderWidth,
    onload,
    onerror,
  }: Props = $props();
</script>

<img
  {id}
  src={src || undefined}
  srcset={srcSet}
  {sizes}
  alt={accessibilityRole === 'img' ? alt : ''}
  role={accessibilityRole === 'img' ? undefined : accessibilityRole}
  {loading}
  decoding="async"
  {onload}
  {onerror}
  style={layoutStyles({
    aspectRatio,
    inlineSize: inlineSize === 'fill' ? '100%' : inlineSize,
    objectFit,
    border,
    borderColor,
    borderRadius,
    borderStyle,
    borderWidth,
  })}
  use:layout={{
    aspectRatio,
    inlineSize: inlineSize === 'fill' ? '100%' : inlineSize,
    objectFit,
    border,
    borderColor,
    borderRadius,
    borderStyle,
    borderWidth,
  }}
/>

<style>
  @reference 'tailwindcss';
  img {
    @apply block max-w-full;
    block-size: auto;
    box-sizing: border-box;
  }
</style>
