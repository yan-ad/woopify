# ButtonGroup with a menu

Use `primaryAction` and `menuAction` to render a joined primary split button. The main action and menu trigger remain independent controls; Menu is declared separately and renders no trigger itself.

```svelte
<script lang="ts">
  import { Button, ButtonGroup, Menu } from '@yan-ad/woopify';
</script>

<ButtonGroup accessibilityLabel="Fulfillment actions">
  {#snippet primaryAction()}
    <Button variant="primary" onclick={() => console.log('Fulfill')}>Mark as fulfilled</Button>
  {/snippet}
  {#snippet menuAction()}
    <Button
      variant="primary"
      commandFor="fulfillment-menu"
      accessibilityLabel="More fulfillment actions"
    />
  {/snippet}
</ButtonGroup>
<Menu id="fulfillment-menu">
  <Button variant="primary" onclick={() => console.log('Unfulfill')}>Mark as unfulfilled</Button>
</Menu>
```

The menu trigger automatically shows a chevron and exposes expanded state. Arrow keys open and navigate the Menu, and Escape returns focus. Supply a unique Menu ID per instance. `secondaryActions` renders separate secondary controls before the joined pair. Existing `gap="none"` groups remain supported, and their primaryAction is no longer omitted.
