<script lang="ts">
  import Field from './Field.svelte';
  import type { FieldProps } from './props';
  import { normalizeColor } from './color-value';
  let { defaultValue = '', value = $bindable(defaultValue), ...props }: FieldProps = $props();
  $effect(() => {
    const normalized = normalizeColor(value, props.alpha);
    if (normalized !== value) value = normalized;
  });
</script>

<Field {...props} {defaultValue} kind="color" bind:value />
