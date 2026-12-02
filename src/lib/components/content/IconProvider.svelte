<script lang="ts">
  import { setContext, type Snippet } from 'svelte';
  import { writable } from 'svelte/store';
  import { iconRegistryContext, type IconRegistry } from './icon-registry';
  let { icons, children }: { icons: IconRegistry; children?: Snippet } = $props();
  const registry = writable<IconRegistry>({});
  setContext(iconRegistryContext, registry);
  $effect.pre(() => registry.set(icons));
  // Initialize synchronously for server rendering too.
  // svelte-ignore state_referenced_locally
  registry.set(icons);
</script>

{@render children?.()}
