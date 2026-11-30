<script lang="ts">
  import { setContext } from 'svelte';
  import type { Snippet } from 'svelte';
  import { buttonContext } from './button-context';
  let { children, variant }: { children?: Snippet; variant: 'primary' | 'secondary' } = $props();
  setContext(buttonContext, {
    get variant() {
      return variant;
    },
  });
</script>

{@render children?.()}
