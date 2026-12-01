<script lang="ts">
  import Icon from '../../src/lib/components/content/Icon.svelte';
  let { size = 'base' }: { size?: 'small' | 'base' } = $props();
</script>

<Icon {size} type="info" accessibilityLabel="External search">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg
  >
</Icon>
