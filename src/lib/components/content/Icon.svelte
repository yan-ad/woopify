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
  style:color={tone !== 'auto' ? toneColor[tone] : color === 'subdued' ? '#616161' : '#4a4a4a'}
  >{@html svg}</span
>

<style>
  @reference 'tailwindcss';
  span {
    @apply inline-flex shrink-0 items-center justify-center;
    inline-size: 20px;
    block-size: 20px;
    vertical-align: middle;
    fill: currentColor;
  }
  .small {
    inline-size: 16px;
    block-size: 16px;
  }
  span :global(svg) {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    fill: currentColor;
  }
</style>
