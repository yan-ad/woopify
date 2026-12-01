<script lang="ts">
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    containerName?: string;
  }
  let { children, id, containerName = '' }: Props = $props();
</script>

<div
  {id}
  data-query-container
  style:container-name={'s-default ' + containerName.replace(/[^a-zA-Z0-9_ -]/g, '')}
>
  {@render children?.()}
</div>

<style>
  @reference 'tailwindcss';
  div {
    @apply min-w-0;
    container-type: inline-size;
    inline-size: 100%;
    max-inline-size: 100%;
    box-sizing: border-box;
  }
</style>
