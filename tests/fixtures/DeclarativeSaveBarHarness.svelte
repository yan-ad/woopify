<script lang="ts">
  import { SaveBar, Button } from '../../src/lib';
  let { initialOpen = false, onSave }: { initialOpen?: boolean; onSave?: () => Promise<void> } =
    $props();
  // svelte-ignore state_referenced_locally
  let open = $state(initialOpen);
</script>

<button onclick={() => (open = true)}>Open declarative</button>
<button onclick={() => (open = false)}>Close declarative</button>
<output data-testid="open">{String(open)}</output>
<SaveBar bind:open message="Custom changes" {onSave}>
  {#snippet primaryAction({ save, pending })}<Button disabled={pending} onclick={() => void save()}
      >Publish changes</Button
    >{/snippet}
  {#snippet secondaryActions({ discard, pending })}<Button
      disabled={pending}
      onclick={() => void discard()}>Reset changes</Button
    >{/snippet}
</SaveBar>
