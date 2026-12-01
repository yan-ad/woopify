# Save bar

`useSaveBar` is a Svelte lifecycle utility; call it while initializing a component. It mounts a floating save bar automatically and removes its UI, listeners, and History wrappers when the owner is destroyed. The utility is SSR-safe (nothing mounts on the server).

```svelte
<script lang="ts">
  import { useSaveBar, TextField } from '@yan-ad/woopify';
  let title = $state('Snowboard');
  let saved = $state(title);
  const saveBar = useSaveBar({
    onSave: async () => {
      // Persist changes; throw on failure or return false for invalid input.
      saved = title;
    },
    onDiscard: () => {
      title = saved;
    },
  });
</script>

<TextField
  label="Product title"
  bind:value={title}
  oninput={() => (title === saved ? saveBar.hide() : saveBar.show())}
/>
```

Methods: `show`, `hide`, `toggle`, `save`, `discard`, `leaveConfirmation`, `guardNavigation`, `update`, `jiggle`, `destroy`. `showing` and `loading` are snapshots; `state` is a readable store. All actions return promises; pending actions cannot be dismissed. `hide` intentionally releases navigation after an application-controlled resolution. A missing action callback resolves immediately. Errors are displayed and retain the unsaved state.

Unlike Shopify's admin-owned confirmation dialog, `leaveConfirmation()` waits until this bar is saved, discarded, or explicitly hidden. It rejects with `AbortError` on destruction. It does not discard automatically. Example: `await saveBar.leaveConfirmation(); navigate('/products');`.

Links and History API URL changes are blocked while shown, and Escape triggers visual feedback instead of dismissing it. Modern browsers with cancellable Navigation API events also block back/forward before the router updates. The hash/popstate fallback restores the URL and suppresses later listeners, but cannot reconstruct the browser history stack or roll back an earlier router listener; use your router's before-navigation hook with `saveBar.guardNavigation(() => navigate(...))` for strict protection. Direct app-state changes cannot be intercepted generically. Cross-document leave/reload protection uses `beforeunload` and the browser's own confirmation (requires user activation). Modified/new-tab links are allowed because the current page remains intact.

Reference: https://shopify.dev/docs/api/app-home/latest/apis/user-interface-and-interactions/save-bar-api

## Custom labels and motion

All visible text is configurable, including while the bar is open:

```ts
const saveBar = useSaveBar({
  message: 'You have unsaved product changes',
  saveLabel: 'Save product',
  discardLabel: 'Revert changes',
  onSave: async () => {
    /* persist changes */
  },
  onDiscard: () => {
    /* restore saved values */
  },
});
saveBar.update({ message: 'Unsaved settings', saveLabel: 'Apply settings' });
```

Entry and exit use a short fade and vertical slide. Reduced-motion users receive only a brief fade. Hidden bars are inert; their entry/exit wrapper is separate from the jiggle animation. Browsers without discrete display transitions hide immediately on exit.

Toast and Save Bar share one feedback portal. Save Bar takes priority; toasts called before or during it wait until changes are resolved, then morph into the same top-center pill. Toast timers are paused during this handoff. You can call `toast.show('Saved')` directly inside `onSave`.

Navigation protection follows the visible feedback: toast mode allows navigation (including explicit router guards and leave confirmation), even if unsaved changes remain. Returning to Save Bar mode restores protection. Navigating away while an error toast is displayed can therefore abandon unsaved changes.
