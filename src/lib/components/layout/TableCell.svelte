<script lang="ts">
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    colSpan?: number;
    rowSpan?: number;
    headers?: string;
  }
  let { children, id, colSpan, rowSpan, headers }: Props = $props();
</script>

<td {id} colspan={colSpan} rowspan={rowSpan} {headers}>{@render children?.()}</td>
