<script lang="ts">
  import { SaveBar, useToast, TextField, Button, Section, Stack, Paragraph } from '../lib';
  import CodePanel from './CodePanel.svelte';
  const toast = useToast();
  let title = $state('Snowboard');
  let saved = $state('Snowboard');
  let fail = $state(false);
  let message = $state('Unsaved changes');
  let saveLabel = $state('Save');
  let discardLabel = $state('Discard');
  let open = $state(false);
  let bar: SaveBar;
  async function onSave() {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (fail) {
      toast.show('Could not save. Your changes are still here.', { isError: true });
      return false;
    }
    saved = title;
    toast.show('Product changes saved');
  }
  function onDiscard() {
    title = saved;
    toast.show('Product changes discarded');
  }
  const code =
    `<script lang="ts">\n  import { SaveBar, TextField } from '@yan-ad/woopify';\n  let open = $state(false);\n  let title = $state('Snowboard');\n  let saved = $state(title);\n<` +
    `/script>\n\n<SaveBar bind:open message="Unsaved changes" saveLabel="Save" discardLabel="Discard"\n  onSave={() => { saved = title; }} onDiscard={() => { title = saved; }} />\n<TextField label="Product title" bind:value={title} oninput={() => open = title !== saved} />`;
</script>

<SaveBar bind:this={bar} bind:open {message} {saveLabel} {discardLabel} {onSave} {onDiscard} />
<h1 id="main-content" tabindex="-1">Save bar</h1>
<p>
  Render <code>SaveBar</code> and bind its open state. Edit the title, then try a sidebar link or Escape.
  Save or discard to unlock navigation.
</p>
<Section heading="Try it"
  ><Stack gap="base">
    <TextField label="Product title" bind:value={title} oninput={() => (open = title !== saved)} />
    <TextField label="Save bar message" bind:value={message} />
    <TextField label="Save button label" bind:value={saveLabel} />
    <TextField label="Discard button label" bind:value={discardLabel} />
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
            history.pushState(null, '', '/getting-started');
            window.dispatchEvent(new PopStateEvent('popstate'));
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
    <code>show(), hide()</code> return promises. Hiding explicitly releases the guard; hide is ignored
    during a pending action.
  </li>
  <li>
    <code>bind:open</code> controls visibility. Labels and callbacks are reactive component props.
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
    <code>primaryAction</code> and <code>secondaryActions</code> snippets customize the buttons. Each
    receives its action callback and pending state.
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
