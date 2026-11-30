<script lang="ts">
  import { interestTarget } from './interest';
  import type { LockedProps, Tone } from '../../types';
  import { icons } from './icon-data';
  import { toneColor } from './content';
  interface Props extends LockedProps {
    id?: string;
    type?: string;
    color?: 'base' | 'subdued';
    interestFor?: string;
    size?: 'small' | 'base';
    tone?: Tone;
    accessibilityLabel?: string;
  }
  let {
    id,
    type = '',
    color = 'base',
    interestFor,
    size = 'base',
    tone = 'auto',
    accessibilityLabel,
  }: Props = $props();
  const svg = $derived(icons[type] ?? '');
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
  style:color={tone !== 'auto' ? toneColor[tone] : color === 'subdued' ? '#616161' : '#101010'}
  >{@html svg}</span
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
    fill: currentColor;
  }
</style>
