<script lang="ts">
  import ClickableChip from '../src/lib/components/actions/ClickableChip.svelte';
  let {
    disabled = false,
    color = 'base',
    href,
    onremove,
    onafterhide,
    onclick,
  }: {
    disabled?: boolean;
    color?: 'base' | 'strong' | 'subdued';
    href?: string;
    onremove?: (event: Event) => void;
    onafterhide?: () => void;
    onclick?: (event: MouseEvent) => void;
  } = $props();
</script>

<ClickableChip
  id="test-chip"
  accessibilityLabel="Summer collection"
  removable
  {disabled}
  {color}
  {href}
  {onremove}
  {onafterhide}
  {onclick}
>
  {#snippet graphic()}<svg viewBox="0 0 16 16"><path d="M2 8h12" /></svg>{/snippet}
  Summer collection
</ClickableChip>
