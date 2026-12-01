<script lang="ts">
  import { Button, ButtonGroup, Menu } from '../../src/lib';
  let { onfulfill }: { onfulfill: () => void } = $props();
</script>

<ButtonGroup accessibilityLabel="Fulfillment actions">
  {#snippet primaryAction()}<Button onclick={onfulfill}>Mark as fulfilled</Button>{/snippet}
  {#snippet menuAction()}<Button
      commandFor="fulfillment-menu"
      accessibilityLabel="More fulfillment actions"
    />{/snippet}
</ButtonGroup>
<Menu id="fulfillment-menu"><Button>Mark as unfulfilled</Button></Menu>
