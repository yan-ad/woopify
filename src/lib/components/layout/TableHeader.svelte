<script lang="ts">
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    format?: 'base' | 'numeric' | 'currency';
    listSlot?: 'primary' | 'secondary' | 'kicker' | 'inline' | 'labeled';
    scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
    colSpan?: number;
    rowSpan?: number;
  }
  let {
    children,
    id,
    format = 'base',
    listSlot = 'labeled',
    scope = 'col',
    colSpan,
    rowSpan,
  }: Props = $props();
</script>

<th {id} {scope} colspan={colSpan} rowspan={rowSpan} data-format={format} data-list-slot={listSlot}
  >{@render children?.()}</th
>
