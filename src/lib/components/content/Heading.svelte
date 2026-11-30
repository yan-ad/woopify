<script lang="ts">
  import { getContext } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import type { Visibility } from '../layout/layout';
  import { headingContext } from '../layout/heading-context';
  const typography = {
    small: ['0.75rem', 1.5, '-0.005em'],
    base: ['0.8125rem', 20 / 13, '-0.01em'],
    large: ['0.9375rem', 22 / 15, '-0.01em'],
    'large-100': ['0.9375rem', 22 / 15, '-0.01em'],
    'large-200': ['1.375rem', 28 / 22, '-0.02em'],
    'large-300': ['1.625rem', 32 / 26, '-0.02em'],
    'large-400': ['1.8125rem', 36 / 29, '-0.02em'],
    auto: ['0.8125rem', 20 / 13, '-0.01em'],
  } as const;
  interface Props extends ChildrenProps {
    accessibilityRole?: 'none' | 'presentation' | 'heading';
    accessibilityVisibility?: Visibility;
    fontSize?:
      | 'small'
      | 'base'
      | 'large'
      | 'large-100'
      | 'large-200'
      | 'large-300'
      | 'large-400'
      | 'auto';
    lineClamp?: number;
    level?: 1 | 2 | 3 | 4 | 5 | 6;
  }
  let {
    children,
    id,
    accessibilityRole = 'heading',
    accessibilityVisibility = 'visible',
    fontSize = 'auto',
    lineClamp = Infinity,
    level,
  }: Props = $props();
  const contextLevel = getContext<number>(headingContext) ?? 2;
</script>

<svelte:element
  this={accessibilityRole === 'heading' ? 'h' + (level ?? contextLevel) : 'div'}
  {id}
  role={accessibilityRole === 'heading' ? undefined : accessibilityRole}
  aria-hidden={accessibilityVisibility === 'hidden' ? true : undefined}
  class:exclusive={accessibilityVisibility === 'exclusive'}
  class:clamped={Number.isFinite(lineClamp)}
  style:--lines={lineClamp}
  style:font-size={typography[fontSize][0]}
  style:line-height={typography[fontSize][1]}
  style:letter-spacing={typography[fontSize][2]}>{@render children?.()}</svelte:element
>

<style>
  @reference 'tailwindcss';
  :is(h1, h2, h3, h4, h5, h6, div) {
    color: #101010;
    font-family:
      ShopifyInter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    margin: 0;
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .exclusive {
    @apply sr-only;
  }
  .clamped {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--lines);
    line-clamp: var(--lines);
    overflow: clip;
  }
</style>
