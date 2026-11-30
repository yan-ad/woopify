<script lang="ts">
  import { interestTarget } from './interest';

  import { type TextProps, toneColor, fontSizes, fontWeights } from './content';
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
  style:font-size={fontSizes[fontSize]}
  style:font-weight={fontWeight === 'auto' && type !== 'strong'
    ? 'inherit'
    : fontWeights[fontWeight === 'auto' ? 'bold' : fontWeight]}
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
