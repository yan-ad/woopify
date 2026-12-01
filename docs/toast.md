# Toast utility

Call `useToast()` during Svelte component initialization. It mounts a shared top-centered notification viewport and cleans up timers and UI on component destruction; no browser APIs run during SSR.

```svelte
<script lang="ts">
  import { useToast, Button } from '@yan-ad/woopify';
  const toast = useToast({ duration: 5000 });
</script>

<Button onclick={() => toast.show('Courier settings back to configuration')}>
  Show notification
</Button>
```

- `show(message, options?)` returns the owner's toast ID, replaces its existing message, and restarts its timeout.
- `hide(id?)` dismisses the current message. A mismatched ID is ignored.
- `destroy()` explicitly disposes the utility; owner teardown already does this.
- `showing` is a current snapshot; subscribe to `state` for reactive `{ id, message, showing, dismissLabel }`.
- Options: `duration` in milliseconds (default 5000, `0` means persistent), `dismissLabel`, and `onDismiss`. Defaults can be passed to `useToast`; individual calls can override them.

```ts
const id = toast.show('Changes saved', {
  duration: 0,
  dismissLabel: 'Dismiss saved confirmation',
  onDismiss: () => console.log('Dismissed'),
});
toast.hide(id);
```

Separate utility owners share one viewport and stack their messages. Timers pause independently during pointer hover, keyboard focus within the toast, and while the document is hidden. The overlapping close control appears on hover/focus and stays visible on touch devices. It is a Woopify tertiary Button with the bundled close icon. Keyboard users can Tab to it or press Escape while focused inside the toast. A toast never takes focus automatically; manually dismissing a focused toast returns focus to the previously focused connected element.

Notifications use a manual native popover where supported (fixed-position fallback otherwise), so outside clicks do not dismiss them. Entry/exit use brief opacity/translation transitions; reduced-motion users receive a brief fade. The visible message is announced using `ariaNotify` where supported and a persistent polite live region otherwise. Without discrete display-transition support, dismissal is immediate.

Use toasts for supplementary, non-critical feedback only. Keep outcomes available elsewhere in the page, offer persistent duration when appropriate, and use inline errors or banners for important information. Do not show notifications inside or behind modal dialogs. The utility does not automatically suppress messages when unrelated application modals open. Toasts do not block navigation.

## Shared feedback portal

Toast and Save Bar use the same manual top-layer portal. While any Save Bar is showing, toasts wait with their dismissal timers paused. Handoffs morph the pill in place over 280ms: its dimensions and background adapt while content crossfades, without moving upward or leaving an empty gap. Standalone dismissal instead slides upward over 300ms with its fade delayed until the final 70ms. Calling a toast inside `onSave` or `onDiscard` is supported: it appears after the Save Bar resolves. Showing a Save Bar while a toast is visible transitions the toast out and retains its remaining time for later. The portal is removed when its final utility owner is destroyed.

## Shopify-style options

`show(message, { duration, action, onAction, isError, onDismiss })` returns a string ID; pass it to `hide(id)`. `action` renders a Woopify button and `onAction` runs without automatically dismissing the notification. `isError` uses an error-colored pill. `onDismiss` fires for the close control or keyboard dismissal, not timer expiry or programmatic `hide(id)` (following Shopify's option definition). `dismissLabel` and persistent `duration: 0` remain Woopify extensions.

```ts
const id = toast.show('Could not save. Your changes are still here.', {
  isError: true,
  action: 'Retry',
  onAction: () => {
    toast.hide(id);
    void saveBar.save();
  },
  onDismiss: () => console.log('User dismissed the notification'),
});
```

Error toasts temporarily take priority over an unresolved Save Bar. Navigation is unlocked while the toast is displayed; after it exits, the Save Bar returns and navigation protection reactivates. Normal confirmation toasts continue waiting behind unsaved changes. Close dismissal slides the toast upward before it disappears; reduced-motion users receive a short fade.

Navigation protection follows the visible feedback: toast mode allows navigation (including explicit router guards and leave confirmation), even if unsaved changes remain. Returning to Save Bar mode restores protection. Navigating away while an error toast is displayed can therefore abandon unsaved changes.
