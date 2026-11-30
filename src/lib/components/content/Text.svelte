<script lang="ts">
  import { interestTarget } from './interest';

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
  interface Props extends TextProps {
    type?: 'strong' | 'generic' | 'address' | 'redundant';
    interestFor?: string;
  }
  let {
    children,
    id,
    accessibilityVisibility = 'visible',
    color = 'base',
    dir = '',
    fontSize = 'auto',
    fontWeight = 'auto',
    tone = 'auto',
    fontVariantNumeric = 'auto',
    type = 'generic',
    interestFor,
  }: Props = $props();
</script>

<svelte:element
  this={type === 'strong'
    ? 'strong'
    : type === 'address'
      ? 'address'
      : type === 'redundant'
        ? 's'
        : 'span'}
  {id}
  dir={dir || undefined}
  aria-hidden={accessibilityVisibility === 'hidden' ? true : undefined}
  class:exclusive={accessibilityVisibility === 'exclusive'}
  data-interest-for={interestFor}
  use:interestTarget={interestFor}
  aria-describedby={interestFor}
  tabindex={interestFor ? 0 : undefined}
  style:color={tone !== 'auto' ? toneColor[tone] : color === 'subdued' ? '#616161' : undefined}
  style:font-size={typography[fontSize][0]}
  style:line-height={typography[fontSize][1]}
  style:letter-spacing={typography[fontSize][2]}
  style:font-weight={fontWeight === 'auto' && type !== 'strong'
    ? 'inherit'
    : fontWeights[fontWeight === 'auto' ? 'bold' : fontWeight]}
  style:font-variant-numeric={fontVariantNumeric === 'auto' ? undefined : fontVariantNumeric}
  >{@render children?.()}</svelte:element
>

<style>
  @reference 'tailwindcss';
  :is(span, strong, address, s) {
    color: #101010;
    font-family:
      ShopifyInter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    overflow-wrap: anywhere;
  }
  address {
    display: inline;
    font-style: normal;
  }
  .exclusive {
    @apply sr-only;
  }
  :is(span, strong, address, s) :global(:is(a, button)[data-tone='auto']) {
    color: inherit;
    text-decoration: underline;
  }
</style>
