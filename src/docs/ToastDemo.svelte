<script lang="ts">
  import { useToast, Button, TextField, NumberField, Section, Stack, Paragraph } from '../lib';
  import CodePanel from './CodePanel.svelte';
  let toastSequence = 0;
  let message = $state('Courier settings back to configuration');
  let duration = $state('5000');
  let lastMessage = $state('No notifications yet.');
  const toast = useToast();
  const code =
    `<script lang="ts">\n  import { useToast, Button } from '@yan-ad/woopify';\n  const toast = useToast({ duration: 5000 });\n<` +
    `/script>\n\n<Button onclick={() => toast.show('Courier settings back to configuration')}>Show toast</Button>\n\n<!-- Keep important information available elsewhere; use duration: 0 for persistent messages. -->`;
</script>

<h1 id="main-content" tabindex="-1">Toast</h1>
<p>
  A compact top-centered notification. The close button stays inside the right edge. Hover or focus
  expands stacked notifications and pauses dismissal.
</p>
<Section heading="Try it"
  ><Stack gap="base">
    <TextField label="Toast message" bind:value={message} />
    <NumberField label="Duration (milliseconds; 0 stays visible)" bind:value={duration} min="0" />
    <Stack direction="inline" gap="small"
      ><Button
        onclick={() => {
          lastMessage = message;
          toast.show(message, { duration: Number(duration) });
        }}>Show toast</Button
      ><Button onclick={() => toast.show(message, { loading: true })}>Show loading toast</Button>
      <Button onclick={() => toast.show('Saved successfully')}>Complete loading</Button>
      <Button
        onclick={() =>
          toast.show(`Notification ${++toastSequence}`, {
            id: `demo-${toastSequence}`,
            duration: 10000,
          })}>Add stacked toast</Button
      >
      <Button onclick={() => toast.hide()}>Hide toast</Button></Stack
    >
    <Paragraph color="subdued">Last notification: {lastMessage}</Paragraph>
  </Stack></Section
>
<h2>Usage</h2>
<CodePanel {code} />
<CodePanel
  code={"const id = toast.show('Saving…', { loading: true });\ntry {\n  await saveChanges();\n  toast.update(id, 'Saved successfully', { loading: false });\n} catch {\n  toast.update(id, 'Could not save', { loading: false, isError: true });\n}\n// Or dismiss explicitly: toast.hide(id);"}
  language="typescript"
/>
<p>
  Loading toasts show a spinner on the left and stay visible until replaced or hidden. An explicit
  duration (including controller defaults) overrides this. A regular show call removes the loading
  spinner.
</p>
<h2>Stacked notifications</h2>
<CodePanel
  code={"toast.show('Uploading…', { id: 'upload', loading: true });\ntoast.show('Order created', { id: 'order' });\n// Same ID updates its existing toast:\ntoast.show('Upload complete', { id: 'upload' });\ntoast.hide('order');"}
  language="typescript"
/>
<p>
  Every show call stacks a new toast by default. Hover or keyboard focus expands the stack and
  pauses timers. Deeper cards fade while collapsed. Reuse an ID or call update(id, message, options)
  to update one toast; destroy(id) removes it immediately.
</p>
<h2>API</h2>
<ul>
  <li>
    <code>useToast(defaultOptions?)</code>: call during component initialization. Automatically
    mounts a shared notification viewport and cleans up on destruction.
  </li>
  <li>
    <code>show(message, options?)</code>: adds a new stacked message and returns its ID. Options:
    <code>loading</code>, <code>isError</code>, <code>action</code>, <code>onAction</code>,
    <code>duration</code>, <code>dismissLabel</code>, <code>onDismiss</code>.
  </li>
  <li>
    <code>update(id, message, options?)</code> updates an existing toast. <code>hide(id?)</code>
    dismisses it. <code>destroy(id)</code> removes one immediately; <code>destroy()</code> disposes all
    owned toasts.
  </li>
  <li>
    <code>showing</code> is a snapshot; <code>state</code> is a readable store. Separate callers share
    a stacked viewport.
  </li>
</ul>
<p>
  Use toasts only for supplementary, non-critical feedback. Keep results available in the page; do
  not use them inside or behind modal dialogs. Defaults to 5 seconds, pauses while hovered/focused
  or the tab is hidden; set duration to 0 for persistent notifications. Showing never steals focus.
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
