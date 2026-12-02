<script lang="ts">
  import { getContext } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import { tableInteractionContext } from './table-context';
  import { delegateTableRow } from './table-interactions';
  interface Props extends ChildrenProps {
    clickDelegate?: string;
  }
  let { children, id, clickDelegate }: Props = $props();
  const table = getContext<{ loading: () => boolean } | undefined>(tableInteractionContext);
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (The delegated native control remains keyboard accessible.) -->
<tr
  {id}
  data-clickable={!!clickDelegate && !table?.loading()}
  onclick={(event) => delegateTableRow(event, clickDelegate, table?.loading())}
  >{@render children?.()}</tr
>
