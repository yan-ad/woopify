<script lang="ts">
  import ReferencePlayground from './ReferencePlayground.svelte';
  let {
    name,
    compact = false,
    oncode,
  }: { name: string; compact?: boolean; oncode?: (code: string) => void } = $props();
</script>

<ReferencePlayground {name} {compact} {oncode} />
