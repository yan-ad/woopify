<script lang="ts">
  import { layout, layoutStyles, role, type BoxProps } from './layout';
  interface Props extends BoxProps {
    direction?: string;
    gap?: string;
    rowGap?: string;
    columnGap?: string;
    alignItems?: string;
    alignContent?: string;
    justifyContent?: string;
  }
  let {
    children,
    id,
    accessibilityLabel,
    accessibilityRole = 'generic',
    accessibilityVisibility = 'visible',
    background,
    blockSize,
    inlineSize,
    maxBlockSize,
    maxInlineSize,
    minBlockSize,
    minInlineSize,
    border,
    borderColor,
    borderRadius,
    borderStyle,
    borderWidth,
    display,
    overflow,
    padding,
    paddingBlock,
    paddingInline,
    paddingBlockStart,
    paddingBlockEnd,
    paddingInlineStart,
    paddingInlineEnd,
    direction = 'block',
    gap,
    rowGap,
    columnGap,
    alignItems,
    alignContent,
    justifyContent,
  }: Props = $props();
  const styles = $derived({
    background,
    blockSize,
    inlineSize,
    maxBlockSize,
    maxInlineSize,
    minBlockSize,
    minInlineSize,
    border,
    borderColor,
    borderRadius,
    borderStyle,
    borderWidth,
    display,
    overflow,
    padding,
    paddingBlock,
    paddingInline,
    paddingBlockStart,
    paddingBlockEnd,
    paddingInlineStart,
    paddingInlineEnd,
    direction,
    gap,
    rowGap,
    columnGap,
    alignItems: alignItems ?? (direction === 'block' ? 'start' : undefined),
    alignContent,
    justifyContent,
  });
</script>

<div
  {id}
  role={role(accessibilityRole) as import('svelte/elements').AriaRole}
  aria-label={accessibilityLabel}
  aria-hidden={accessibilityVisibility === 'hidden' ? true : undefined}
  class:exclusive={accessibilityVisibility === 'exclusive'}
  style={layoutStyles(styles)}
  use:layout={styles}
>
  {@render children?.()}
</div>

<style>
  @reference 'tailwindcss';
  div {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    box-sizing: border-box;
    min-inline-size: 0;
    display: flex;
    flex-wrap: wrap;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
