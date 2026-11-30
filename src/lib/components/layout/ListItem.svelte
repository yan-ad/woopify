<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<li {id}>{@render children?.()}</li>

<style>
  @reference 'tailwindcss';
  li {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    padding: 0;
  }
  :global(li) + li {
    margin-block-start: 4px;
  }
</style>
