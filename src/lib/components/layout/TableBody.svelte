<script lang="ts">
  import { setContext } from 'svelte';
  import { tableBodyContext } from './table-context';
  import type { ChildrenProps } from '../../types';
  setContext(tableBodyContext, true);
  let { children, id }: ChildrenProps = $props();
</script>

<tbody {id}>{@render children?.()}</tbody>
