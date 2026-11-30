<script lang="ts">
  import ReferencePlayground from './ReferencePlayground.svelte';
  let { compact = false, oncode }: { compact?: boolean; oncode?: (code: string) => void } =
    $props();
</script>

<ReferencePlayground name="Switch" {compact} {oncode} />
