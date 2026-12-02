<script lang="ts">
  import type { IconSource } from './icon-source';
  import type { Snippet } from 'svelte';
  import { interestTarget } from './interest';
  import type { LockedProps, Tone } from '../../types';
  import { getContext } from 'svelte';
  import { configuredIcons, iconRegistryContext, type IconRegistryStore } from './icon-registry';
  import { iconToneColor } from './content';
  interface Props extends LockedProps {
    id?: string;
    /** Custom SVG/icon component; takes precedence over the bundled type. */
    children?: Snippet;
    type?: IconSource;
    color?: 'base' | 'subdued';
    interestFor?: string;
    size?: 'small' | 'base';
    tone?: Tone;
    accessibilityLabel?: string;
  }
  let {
    id,
    children,
    type = '',
    color = 'base',
    interestFor,
    size = 'base',
    tone = 'auto',
    accessibilityLabel,
  }: Props = $props();
  const registry =
    getContext<IconRegistryStore | undefined>(iconRegistryContext) ?? configuredIcons;
  const External = $derived(typeof type === 'function' ? type : $registry[type]);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (An informational icon with interestFor must be keyboard focusable to expose its tooltip.) -->
<span
  {id}
  role={accessibilityLabel ? 'img' : undefined}
  aria-label={accessibilityLabel}
  aria-hidden={!accessibilityLabel && !interestFor ? true : undefined}
  data-interest-for={interestFor}
  use:interestTarget={interestFor}
  aria-describedby={interestFor}
  tabindex={interestFor ? 0 : undefined}
  class:small={size === 'small'}
  class:external={!!children || !!External}
  style:color={tone !== 'auto' ? iconToneColor[tone] : color === 'subdued' ? '#606060' : 'inherit'}
  >{#if children}{@render children()}{:else if External}<External />{/if}</span
>

<style>
  span {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    inline-size: 20px;
    block-size: 20px;
    vertical-align: middle;
    line-height: 13px;
    fill: currentColor;
  }
  span.external {
    fill: none;
  }
  /* Keep 24-unit SVG glyphs consistent across built-in Lucide and custom providers. */
  span.external :global(svg) {
    width: 16px !important;
    height: 16px !important;
    inline-size: 16px !important;
    block-size: 16px !important;
    flex: none;
  }
  span.external.small :global(svg) {
    width: 12px !important;
    height: 12px !important;
    inline-size: 12px !important;
    block-size: 12px !important;
  }
  .small :global(svg) {
    inline-size: 12px;
    block-size: 12px;
  }
  .small {
    inline-size: 16px;
    block-size: 16px;
  }
  span :global(svg) {
    display: block;
    inline-size: 16px;
    block-size: 16px;
  }
</style>
