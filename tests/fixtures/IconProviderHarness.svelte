<script lang="ts">
  import { Icon, IconProvider } from '../../src/lib';
  import type { IconRegistry } from '../../src/lib';
  let { icons }: { icons: IconRegistry } = $props();
</script>

<IconProvider {icons}><Icon type="search" accessibilityLabel="Scoped icon" /></IconProvider>
