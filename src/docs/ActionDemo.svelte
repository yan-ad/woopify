<script lang="ts">
  import Button from '../lib/components/actions/Button.svelte';
  import ButtonGroup from '../lib/components/actions/ButtonGroup.svelte';
  import Clickable from '../lib/components/actions/Clickable.svelte';
  import ClickableChip from '../lib/components/actions/ClickableChip.svelte';
  import Link from '../lib/components/actions/Link.svelte';
  import Menu from '../lib/components/actions/Menu.svelte';
  import Badge from '../lib/components/feedback/Badge.svelte';
  import Banner from '../lib/components/feedback/Banner.svelte';
  import EmptyState from '../lib/components/feedback/EmptyState.svelte';
  import Progress from '../lib/components/feedback/Progress.svelte';
  import Spinner from '../lib/components/feedback/Spinner.svelte';
  import Modal from '../lib/components/overlays/Modal.svelte';
  import Popover from '../lib/components/overlays/Popover.svelte';
  import Tooltip from '../lib/components/overlays/Tooltip.svelte';
  let { name }: { name: string } = $props();
  let message = $state('');
  let dismissed = $state(false);
  let removed = $state(false);
  let modalOpen = $state(false);
  let progress = $state(0.4);
  const uid = $props.id();
  const modalId = `demo-modal-${uid}`;
  const popoverId = `demo-popover-${uid}`;
  const component = $derived(name.toLowerCase().replace(/[-\s]/g, ''));
</script>

<div class="demo">
  {#if component === 'button'}
    <ButtonGroup
      ><Button variant="primary" onclick={() => (message = 'Changes saved.')}>Save changes</Button
      ><Button onclick={() => (message = 'Changes discarded.')}>Cancel</Button><Button
        variant="tertiary"
        onclick={() => (message = 'Preview ready.')}>Preview</Button
      ><Button tone="critical" onclick={() => (message = 'Product archived.')}>Archive</Button
      ><Button loading accessibilityLabel="Saving changes">Saving</Button></ButtonGroup
    >
  {:else if component === 'buttongroup'}<ButtonGroup accessibilityLabel="Product actions"
      ><Button onclick={() => (message = 'Duplicated product.')}>Duplicate</Button><Button
        onclick={() => (message = 'Product archived.')}>Archive</Button
      >{#snippet primaryAction()}<Button
          variant="primary"
          onclick={() => (message = 'Product published.')}>Publish</Button
        >{/snippet}</ButtonGroup
    >
  {:else if component === 'clickable'}<Clickable
      padding="base"
      border="base"
      borderRadius="large"
      background="base"
      onclick={() => (message = 'Summer collection selected.')}
      ><strong>Summer collection</strong><br />24 products · View collection →</Clickable
    >
  {:else if component === 'clickablechip'}<ClickableChip
      removable
      bind:hidden={removed}
      accessibilityLabel="Active"
      onclick={() => (message = 'Showing active products.')}>Active products</ClickableChip
    >{#if removed}<Button variant="tertiary" onclick={() => (removed = false)}
        >Restore filter</Button
      >{/if}
  {:else if component === 'link'}<p>
      Review the <Link href="https://shopify.dev/docs/api/app-home" target="_blank"
        >App Home documentation ↗</Link
      > or <Link onclick={() => (message = 'Settings opened.')}>open local settings</Link>.
    </p>
  {:else if component === 'menu'}<Button commandFor={`${uid}-menu`}>Product actions</Button><Menu
      id={`${uid}-menu`}
      accessibilityLabel="Product actions"
      ><Button variant="tertiary" onclick={() => (message = 'Product duplicated.')}
        >Duplicate product</Button
      ><Button variant="tertiary" onclick={() => (message = 'Product preview opened.')}
        >Preview product</Button
      ><Button variant="tertiary" tone="critical" onclick={() => (message = 'Product archived.')}
        >Archive product</Button
      ></Menu
    >
  {:else if component === 'badge'}<div class="row">
      <Badge>Draft</Badge><Badge tone="success" icon="check">Active</Badge><Badge tone="info"
        >In progress</Badge
      ><Badge tone="warning">Low stock</Badge><Badge tone="critical">Payment failed</Badge>
    </div>
  {:else if component === 'banner'}<Banner
      heading="Your products are ready to publish"
      tone="success"
      dismissible
      bind:hidden={dismissed}
      >You've added all the required product details.{#snippet secondaryActions()}<Button
          onclick={() => (message = 'Products published.')}>Publish products</Button
        >{/snippet}</Banner
    >{#if dismissed}<Button onclick={() => (dismissed = false)}>Show banner again</Button>{/if}
  {:else if component === 'emptystate'}<EmptyState heading="Add your first product"
      >Start building your catalog. Products you add will appear here.{#snippet graphic()}<span
          class="empty-graphic"
          aria-hidden="true">▧</span
        >{/snippet}{#snippet primaryAction()}<Button
          variant="primary"
          onclick={() => (message = 'New product created. Your catalog is ready to grow.')}
          >Add product</Button
        >{/snippet}{#snippet secondaryActions()}<Button
          onclick={() => (message = 'Import wizard started.')}>Import</Button
        >{/snippet}</EmptyState
    >
  {:else if component === 'progress'}<div class="progress">
      <p>Importing products · {Math.round(progress * 100)}%</p>
      <Progress value={progress} accessibilityLabel="Product import" tone="success" /><Button
        onclick={() => (progress = progress >= 1 ? 0 : Math.min(1, progress + 0.2))}
        >{progress >= 1 ? 'Start again' : 'Import next batch'}</Button
      >
    </div>
  {:else if component === 'spinner'}<div class="row">
      <Spinner accessibilityLabel="Loading products" /><Spinner size="large" /><Spinner
        size="large-100"
      /><span>Loading your products…</span>
    </div>
  {:else if component === 'modal'}<Button commandFor={modalId} variant="primary"
      >Archive product</Button
    ><span class="status">Dialog is {modalOpen ? 'open' : 'closed'}</span><Modal
      id={modalId}
      heading="Archive this product?"
      bind:open={modalOpen}
      >This product will no longer appear in your storefront. You can restore it at any time.{#snippet secondaryActions()}<Button
          commandFor={modalId}
          command="--hide">Cancel</Button
        >{/snippet}{#snippet primaryAction()}<Button
          tone="critical"
          variant="primary"
          onclick={() => {
            modalOpen = false;
            message = 'Product archived.';
          }}>Archive product</Button
        >{/snippet}</Modal
    >
  {:else if component === 'popover'}<Button commandFor={popoverId} command="--toggle"
      >View sales summary</Button
    ><Popover id={popoverId}
      ><div class="summary">
        <strong>Sales this week</strong>
        <p>$12,840.00</p>
        <Badge tone="success">↑ 18% from last week</Badge><Button
          commandFor={popoverId}
          command="--hide"
          variant="tertiary">Close summary</Button
        >
      </div></Popover
    >
  {:else if component === 'tooltip'}<Tooltip
      content="Products are only visible to customers when active."
      >{#snippet trigger()}<Button>What does active mean?</Button>{/snippet}</Tooltip
    >
  {:else}<Button onclick={() => (message = 'Action completed.')}>Try action</Button>{/if}
  {#if message}<p role="status" class="status">{message}</p>{/if}
</div>

<style>
  @reference 'tailwindcss';
  .demo {
    @apply flex flex-col items-start gap-4;
    color: #303030;
    font-size: 13px;
  }
  .row {
    @apply flex flex-wrap items-center gap-3;
  }
  .progress {
    @apply flex w-full max-w-md flex-col gap-4;
  }
  .status {
    color: #616161;
    font-size: 12px;
  }
  .empty-graphic {
    @apply flex size-20 items-center justify-center rounded-2xl text-5xl;
    background: #edf2ed;
    color: #708675;
  }
  .summary {
    @apply flex min-w-56 flex-col items-start gap-3;
  }
  .summary p {
    @apply text-xl font-semibold;
  }
</style>
