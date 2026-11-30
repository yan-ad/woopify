<script lang="ts">
  import type { ChildrenProps } from '../../types';
  interface Props extends ChildrenProps {
    clickDelegate?: string;
  }
  let { children, id, clickDelegate }: Props = $props();
  function delegate(event: MouseEvent) {
    if (!clickDelegate || (event.target as Element).closest('a,button,input,select,textarea,label'))
      return;
    const target = event.currentTarget as HTMLTableRowElement;
    const control = Array.from(target.querySelectorAll<HTMLElement>('[id]')).find(
      (el) => el.id === clickDelegate,
    );
    control?.click();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
<tr {id} onclick={delegate}>{@render children?.()}</tr>
