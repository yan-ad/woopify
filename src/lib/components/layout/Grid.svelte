<script lang="ts">
  import { layout, layoutStyles, role, type BoxProps } from './layout';
  interface Props extends BoxProps {
    gridTemplateColumns?: string;
    gridTemplateRows?: string;
    gap?: string;
    rowGap?: string;
    columnGap?: string;
    alignItems?: string;
    alignContent?: string;
    justifyItems?: string;
    justifyContent?: string;
    placeItems?: string;
    placeContent?: string;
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
    gridTemplateColumns,
    gridTemplateRows,
    gap,
    rowGap,
    columnGap,
    alignItems,
    alignContent,
    justifyItems,
    justifyContent,
    placeItems,
    placeContent,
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
    gridTemplateColumns,
    gridTemplateRows,
    gap,
    rowGap,
    columnGap,
    alignItems,
    alignContent,
    justifyItems,
    justifyContent,
    placeItems,
    placeContent,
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
    border: 0 solid #e3e3e3;
    min-inline-size: 0;
    display: grid;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
