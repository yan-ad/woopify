<script lang="ts">
  import { getContext } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import type { Visibility } from '../layout/layout';
  import { headingContext } from '../layout/heading-context';
  import { fontSizes } from './content';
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
  style:font-size={fontSize === 'auto' ? undefined : fontSizes[fontSize]}
  >{@render children?.()}</svelte:element
>

<style>
  @reference 'tailwindcss';
  :is(h1, h2, h3, h4, h5, h6, div) {
    @apply text-[#303030];
    margin: 0;
    font-size: 0.875rem;
    font-weight: 650;
    line-height: 1.4;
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
