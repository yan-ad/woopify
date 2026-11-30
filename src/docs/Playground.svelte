<script lang="ts">
  import ReferencePlayground from './ReferencePlayground.svelte';
  let {
    name,
    oncode,
    compact = false,
  }: { name: string; oncode?: (code: string) => void; compact?: boolean } = $props();
</script>

{#key name}<ReferencePlayground {name} {oncode} {compact} />{/key}
