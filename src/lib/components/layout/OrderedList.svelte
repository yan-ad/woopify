<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<ol {id}>{@render children?.()}</ol>

<style>
  @reference 'tailwindcss';
  ol {
    @apply text-[#303030];
    margin: 0;
    padding-inline-start: 1.5rem;
    list-style-type: decimal;
  }
</style>
