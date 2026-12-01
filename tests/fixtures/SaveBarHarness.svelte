<script lang="ts">
  import { useSaveBar } from '../../src/lib/utilities/use-save-bar';
  import type { SaveBarController, SaveBarOptions } from '../../src/lib/utilities/save-bar-types';
  let {
    ready,
    options = {},
  }: { ready: (bar: SaveBarController) => void; options?: SaveBarOptions } = $props();
  // svelte-ignore state_referenced_locally
  const bar = useSaveBar(options);
  // svelte-ignore state_referenced_locally
  ready(bar);
</script>
