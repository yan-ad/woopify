<script lang="ts">
  import Field from './Field.svelte';
  import type { FieldProps } from './props';
  let { defaultValue = '', value = $bindable(defaultValue), ...props }: FieldProps = $props();
</script>

<Field {...props} {defaultValue} kind="textarea" bind:value />
