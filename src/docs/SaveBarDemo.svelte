<script lang="ts">
  import { useSaveBar, useToast, TextField, Button, Section, Stack, Paragraph } from '../lib';
  import CodePanel from './CodePanel.svelte';
  const toast = useToast();
  let title = $state('Snowboard');
  let saved = $state('Snowboard');
  let fail = $state(false);
  let message = $state('Unsaved changes');
  let saveLabel = $state('Save');
  let discardLabel = $state('Discard');
  const bar = useSaveBar({
    id: 'product-save-bar',
    onSave: async () => {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (fail) {
        toast.show('Could not save. Your changes are still here.', {
          isError: true,
          action: 'Retry',
          onAction: () => {
            toast.hide();
            void bar.save();
          },
        });
        return false;
      }
      saved = title;
      toast.show('Product changes saved');
    },
    onDiscard: () => {
      title = saved;
      toast.show('Product changes discarded');
    },
  });
  const code =
    `<script lang="ts">\n  import { useSaveBar, TextField } from '@yan-ad/woopify';\n\n  let title = $state('Snowboard');\n  let saved = $state(title);\n  const saveBar = useSaveBar({\n    message: 'You have unsaved product changes',\n    saveLabel: 'Save product',\n    discardLabel: 'Revert changes',\n    onSave: async () => {\n      // Persist to your backend; throw on failure to keep the bar open.\n      saved = title;\n    },\n    onDiscard: () => { title = saved; },\n  });\n<` +
    `/script>\n\n<TextField label="Product title" bind:value={title}\n  oninput={() => title === saved ? saveBar.hide() : saveBar.show()} />`;
</script>

<h1 id="main-content" tabindex="-1">Save bar</h1>
<p>
  Call <code>useSaveBar()</code> during component initialization. Edit the title, then try a sidebar link
  or Escape. Save or discard to unlock navigation.
</p>
<Section heading="Try it"
  ><Stack gap="base">
    <TextField
      label="Product title"
      bind:value={title}
      oninput={() => (title === saved ? bar.hide() : bar.show())}
    />
    <TextField
      label="Save bar message"
      bind:value={message}
      oninput={() => bar.update({ message })}
    />
    <TextField
      label="Save button label"
      bind:value={saveLabel}
      oninput={() => bar.update({ saveLabel })}
    />
    <TextField
      label="Discard button label"
      bind:value={discardLabel}
      oninput={() => bar.update({ discardLabel })}
    />
    <Stack direction="inline" gap="small">
      <Button onclick={() => void bar.show()}>Show save bar</Button>
      <Button
        onclick={() => {
          fail = !fail;
        }}>Save failures: {fail ? 'on' : 'off'}</Button
      >
      <Button
        onclick={() =>
          void bar.guardNavigation(() => {
            location.hash = 'overview';
          })}>Try guarded navigation</Button
      >
    </Stack>
    <Paragraph color="subdued">Saved title: {saved}</Paragraph>
  </Stack></Section
>
<h2>Usage</h2>
<CodePanel {code} />
<h2>API</h2>
<ul>
  <li>
    <code>show(), hide(), toggle()</code> return promises. Hiding explicitly releases the guard; hide
    is ignored during a pending action.
  </li>
  <li>
    <code>showing</code> and <code>loading</code> are current snapshots. Subscribe to
    <code>state</code> for reactive state.
  </li>
  <li>
    <code>save(), discard()</code> await callbacks; a thrown error or <code>false</code> keeps the bar
    open.
  </li>
  <li>
    <code>leaveConfirmation()</code> waits for save/discard/explicit hide. It rejects with AbortError
    if the owner is destroyed.
  </li>
  <li>
    <code>guardNavigation(() =&gt; router.navigate('/path'))</code> blocks state-only routers while shown.
  </li>
  <li>
    <code>update(options), jiggle(), destroy()</code> update configuration, signal blocked navigation,
    or dispose explicitly.
  </li>
</ul>
<p>
  Link clicks, History API URL changes, Escape, and browser navigation are guarded while shown.
  Reload/closing uses the browser’s native unsaved-changes prompt (subject to browser
  user-activation policies). On browsers without cancellable Navigation API traversal, URL
  restoration is best-effort; integrate your router’s before-navigation hook with <code
    >guardNavigation</code
  > for strict route-state protection. The utility does not claim to intercept direct state changes or
  cross-origin redirects.
</p>

<style>
  h1 {
    font-size: 36px;
    letter-spacing: -1px;
    margin: 0 0 16px;
  }
  h2 {
    margin-top: 28px;
  }
  p,
  li {
    font-size: 14px;
    line-height: 1.7;
    color: #4a4a4a;
  }
  p {
    margin-bottom: 24px;
  }
</style>
