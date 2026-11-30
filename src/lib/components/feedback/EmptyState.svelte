<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  let {
    children,
    id,
    heading,
    graphic,
    subheading,
    primaryAction,
    secondaryActions,
  }: ChildrenProps & {
    heading?: string;
    graphic?: Snippet;
    subheading?: Snippet;
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
  } = $props();
</script>

<section {id}>
  {#if graphic}<div class="graphic">{@render graphic()}</div>{/if}{#if heading}<h2>
      {heading}
    </h2>{/if}
  <div class="description">{@render subheading?.()}{@render children?.()}</div>
  <div class="actions">{@render secondaryActions?.()}{@render primaryAction?.()}</div>
</section>

<style>
  @reference 'tailwindcss';
  section {
    @apply mx-auto flex max-w-lg flex-col items-center px-6 py-10 text-center;
  }
  h2 {
    @apply mt-4 text-[16px] font-semibold;
    color: #303030;
  }
  .description {
    @apply mt-2 text-[13px] leading-5;
    color: #616161;
  }
  .actions {
    @apply mt-5 flex flex-wrap justify-center gap-2;
  }
  .graphic {
    @apply flex items-center justify-center;
  }
</style>
