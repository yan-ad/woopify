<script lang="ts">
  import { onMount } from 'svelte';
  import ColorField from '../lib/components/forms/ColorField.svelte';
  import { docsTheme } from './docs-theme';
  let primary = $state('#101010');
  let mounted = $state(false);
  let customized = $state(false);
  onMount(() => {
    const selected = document.documentElement.dataset.woopifyPrimary;
    if (selected && /^#[\da-f]{6}$/i.test(selected)) primary = selected;
    mounted = true;
  });
  $effect(() => {
    if (!mounted || !customized || !/^#[\da-f]{6}$/i.test(primary)) return;
    for (const [token, value] of Object.entries(docsTheme(primary)))
      document.documentElement.style.setProperty(token, value);
    document.documentElement.dataset.woopifyPrimary = primary;
  });
</script>

<div class="theme-customizer">
  <ColorField
    accessibilityLabel="Primary color"
    bind:value={primary}
    oninput={() => (customized = true)}
  />
</div>

<style>
  .theme-customizer {
    inline-size: 160px;
    max-inline-size: 100%;
  }
</style>
