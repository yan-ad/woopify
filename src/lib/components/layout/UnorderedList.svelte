<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<ul {id}>{@render children?.()}</ul>

<style>
  @reference 'tailwindcss';
  ul {
    @apply text-[#303030];
    margin: 0;
    padding-inline-start: 1.5rem;
    list-style-type: disc;
  }
</style>
