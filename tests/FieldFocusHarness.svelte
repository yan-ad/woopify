<script lang="ts">
  import TextField from '../src/lib/components/forms/TextField.svelte';
  import Icon from '../src/lib/components/content/Icon.svelte';
</script>

<TextField label="Decorated input" icon="search" prefix="$" suffix="USD">
  {#snippet accessory()}<Icon type="info" />{/snippet}
</TextField>
<TextField label="Action input">
  {#snippet accessory()}<button type="button">Field action</button>{/snippet}
</TextField>
