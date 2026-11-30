<script lang="ts">
  import { type TextProps, toneColor, fontWeights } from './content';
  const typography = {
    'small-200': ['0.6875rem', 14 / 11, 'normal'],
    'small-100': ['0.75rem', 1.5, '-0.005em'],
    small: ['0.75rem', 1.5, '-0.005em'],
    base: ['0.8125rem', 20 / 13, '-0.01em'],
    large: ['0.9375rem', 22 / 15, 'normal'],
    'large-100': ['0.9375rem', 22 / 15, 'normal'],
    auto: ['inherit', 20 / 13, '-0.01em'],
  } as const;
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
  style:font-size={typography[fontSize][0]}
  style:line-height={typography[fontSize][1]}
  style:letter-spacing={typography[fontSize][2]}
  style:font-weight={fontWeights[fontWeight]}
  style:font-variant-numeric={fontVariantNumeric === 'auto' ? undefined : fontVariantNumeric}
  >{@render children?.()}</svelte:element
>

<style>
  @reference 'tailwindcss';
  span {
    color: #101010;
    font-family:
      ShopifyInter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    overflow-wrap: anywhere;
  }
  .exclusive {
    @apply sr-only;
  }
</style>
