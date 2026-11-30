<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<ol {id}>{@render children?.()}</ol>

<style>
  @reference 'tailwindcss';
  ol {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    margin: 0;
    padding-inline-start: 16px;
    inline-size: fit-content;
    max-inline-size: 100%;
    margin-inline: auto;
    box-sizing: border-box;
    list-style-type: decimal;
  }
</style>
