<script lang="ts">
  import SaveBar from '../../src/lib/components/overlays/SaveBar.svelte';
  import { onMount } from 'svelte';
  import type { SaveBarController, SaveBarOptions } from '../../src/lib/utilities/save-bar-types';
  let {
    ready,
    options = {},
  }: { ready: (bar: SaveBarController) => void; options?: SaveBarOptions } = $props();
  let component: SaveBar;
  onMount(() => ready(component.controller));
</script>

<SaveBar bind:this={component} {...options} />
