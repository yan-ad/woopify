<script lang="ts">
  import type { LockedProps } from '../../types';
  interface Props extends LockedProps {
    id?: string;
    color?: 'base' | 'strong';
    direction?: 'inline' | 'block';
  }
  let { id, color = 'base', direction = 'inline' }: Props = $props();
</script>

<div
  {id}
  role="separator"
  aria-orientation={direction === 'inline' ? 'horizontal' : 'vertical'}
  class:vertical={direction === 'block'}
  class:strong={color === 'strong'}
></div>

<style>
  @reference 'tailwindcss';
  div {
    @apply bg-[#e3e3e3];
    block-size: 1px;
    inline-size: 100%;
    flex-shrink: 0;
  }
  .strong {
    @apply bg-[#8a8a8a];
  }
  .vertical {
    inline-size: 1px;
    block-size: auto;
    align-self: stretch;
    min-block-size: 1em;
  }
</style>
