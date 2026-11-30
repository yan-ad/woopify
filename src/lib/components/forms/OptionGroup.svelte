<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { LockedProps } from '../../types';
  let {
    label,
    disabled = false,
    children,
  }: LockedProps & { label: string; disabled?: boolean; children?: Snippet } = $props();
</script>

<optgroup {label} {disabled}>{@render children?.()}</optgroup>
