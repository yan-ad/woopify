<script lang="ts">
  import { type TextProps, toneColor, fontSizes, fontWeights } from './content';
  interface Props extends TextProps {}
  let {
    children,
    id,
    accessibilityVisibility = 'visible',
    color = 'base',
    dir = '',
    fontSize = 'auto',
    fontWeight = 'auto',
    tone = 'auto',
    fontVariantNumeric = 'tabular-nums',
  }: Props = $props();
</script>

<svelte:element
  this={"span"}
  {id}
  dir={dir || undefined}
  aria-hidden={accessibilityVisibility === 'hidden' ? true : undefined}
  class:exclusive={accessibilityVisibility === 'exclusive'}
  style:color={tone !== 'auto' ? toneColor[tone] : color === 'subdued' ? '#616161' : undefined}
  style:font-size={fontSizes[fontSize]}
  style:font-weight={fontWeights[fontWeight]}
  style:font-variant-numeric={fontVariantNumeric === 'auto' ? undefined : fontVariantNumeric}
  >{@render children?.()}</svelte:element
>

<style>
  @reference 'tailwindcss';
  :is(span, strong, address, s, p) {
    @apply text-[#303030];
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  p {
    margin: 0;
  }
  address {
    display: inline;
    font-style: normal;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
