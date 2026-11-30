<script lang="ts">
  import Checkbox from './Checkbox.svelte';
  import type { ComponentProps } from 'svelte';
  let {
    defaultChecked = false,
    checked = $bindable(defaultChecked),
    ...props
  }: Omit<
    ComponentProps<typeof Checkbox>,
    'role' | 'indeterminate' | 'defaultIndeterminate'
  > = $props();
</script>

<Checkbox {...props} {defaultChecked} role="switch" bind:checked />
