<script lang="ts">
  import type { LockedProps } from '../../types';
  interface Props extends LockedProps {
    id?: string;
    color?: 'base' | 'strong';
    direction?: 'inline' | 'block';
    /** Inline margins: base (default, 16px on each side) or none. */
    marginInline?: 'none' | 'base';
  }
  let { id, color = 'base', direction = 'inline', marginInline = 'base' }: Props = $props();
</script>

<div
  {id}
  role="separator"
  aria-orientation={direction === 'inline' ? 'horizontal' : 'vertical'}
  data-margin-inline={marginInline}
  class:vertical={direction === 'block'}
  class:strong={color === 'strong'}
></div>

<style>
  @reference 'tailwindcss';
  div {
    @apply bg-[#f2f2f2];
    block-size: 1px;
    inline-size: 100%;
    flex-shrink: 0;
  }
  .strong {
    @apply bg-[#8a8a8a];
  }
  [data-margin-inline='base'] {
    margin-inline: 16px;
    inline-size: max(0px, calc(100% - 32px));
  }
  .vertical {
    inline-size: 1px;
    block-size: auto;
    align-self: stretch;
    min-block-size: 1em;
  }
</style>
