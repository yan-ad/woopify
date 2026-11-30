<script lang="ts">
  import type { ChildrenProps } from '../../types';
  let { children, id }: ChildrenProps = $props();
</script>

<thead><tr {id}>{@render children?.()}</tr></thead>
