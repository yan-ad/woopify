# SaveBar

SaveBar is a regular Svelte component under **Overlays**. Render it in your app and bind its visibility; no `useSaveBar()` call or manually mounted host is needed.

```svelte
<script lang="ts">
  import { SaveBar, TextField } from '@yan-ad/woopify';
  let open = $state(false);
  let title = $state('Snowboard');
  let saved = $state(title);
</script>

<SaveBar
  bind:open
  message="Unsaved product changes"
  saveLabel="Save product"
  discardLabel="Revert changes"
  onSave={async () => {
    /* persist changes; throw on failure */ saved = title;
  }}
  onDiscard={() => {
    title = saved;
  }}
/>
<TextField label="Product title" bind:value={title} oninput={() => (open = title !== saved)} />
```

## Props and custom content

`open` is bindable. Other props: `id`, `message`, `saveLabel`, `discardLabel`, `onSave`, `onDiscard`, and `onError`. Labels and callbacks update reactively. Successful Save/Discard closes the bar and updates `open`; returning `false` or throwing keeps it open. Pending actions cannot be dismissed through the imperative hide method.

Customize the action slots without duplicating the save/discard lifecycle:

```svelte
<SaveBar bind:open {onSave} {onDiscard}>
  {#snippet primaryAction({ save, pending })}
    <Button variant="primary" loading={pending} onclick={() => void save()}>Publish</Button>
  {/snippet}
  {#snippet secondaryActions({ discard, pending })}
    <Button disabled={pending} onclick={() => void discard()}>Reset edits</Button>
  {/snippet}
</SaveBar>
```

Import Button from `@yan-ad/woopify` for the custom-action example. Snippet helpers retain async handling, errors, and navigation protection. The snippets receive an action callback and a boolean pending state. Public class/style overrides remain unsupported.

## Behavior and routing

The existing behavior is preserved: floating pill geometry, entry/exit animation, blocked-navigation jiggle, delayed loading feedback, and shared Toast morphs. Internally the component participates in the shared top-layer feedback portal so WordPress and other clipping ancestors cannot hide it; it remains a normal declaratively owned component and cleans up on unmount. No browser DOM work runs during SSR.

Use `bind:this={saveBar}` for optional `show()`, `hide()`, `save()`, `discard()`, `leaveConfirmation()`, and `guardNavigation(callback)` methods. `leaveConfirmation()` waits until resolution and rejects with AbortError on teardown. Links and History API changes are guarded while the SaveBar is visible. State-only routers should call `guardNavigation`; legacy back/forward URL restoration remains best effort. Reload/closing uses the browser's native prompt, subject to user-activation policies.

SaveBar takes priority over ordinary confirmation toasts; error toasts can replace it temporarily. Navigation unlocks while Toast is displayed and reactivates when SaveBar returns. Leaving during an error toast may abandon unsaved changes. Reduced-motion users receive a brief fade instead of movement.

## Migration

Replace `const bar = useSaveBar(options)` with `<SaveBar bind:open {...options} />`. Replace `bar.update({ message })` with reactive props. Component lifetime replaces manual destroy calls. `useToast()` remains a utility. Reference API: https://shopify.dev/docs/api/app-home/latest/apis/user-interface-and-interactions/save-bar-api
