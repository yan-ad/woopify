<script lang="ts">
  import { AppRoot, Page, Button } from '../../src/lib';
  let { show = true, heading = 'Account' }: { show?: boolean; heading?: string } = $props();
</script>

<AppRoot title="Fallback">
  {#if show}<Page {heading}>
      {#snippet breadcrumbActions()}<Button href="#settings">Settings</Button>{/snippet}
      {#snippet secondaryActions()}<Button>Refresh</Button>{/snippet}
      {#snippet primaryAction()}<Button variant="primary">Save account</Button>{/snippet}
      <p>Page content</p>
      <Page heading="Nested example" />
    </Page>{/if}
</AppRoot>
