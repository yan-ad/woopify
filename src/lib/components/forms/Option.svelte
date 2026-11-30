<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { LockedProps } from '../../types';
  let {
    value,
    label,
    disabled = false,
    selected = false,
    defaultSelected = false,
    children,
  }: LockedProps & {
    value: string;
    label?: string;
    disabled?: boolean;
    selected?: boolean;
    defaultSelected?: boolean;
    children?: Snippet;
  } = $props();
</script>

<option {value} {disabled} selected={selected || defaultSelected}
  >{#if children}{@render children()}{:else}{label ?? value}{/if}</option
>
