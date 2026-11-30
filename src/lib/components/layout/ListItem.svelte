<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<li {id}>{@render children?.()}</li>

<style>
  @reference 'tailwindcss';
  li {
    @apply text-[#303030];
    padding-block: 2px;
  }
</style>
