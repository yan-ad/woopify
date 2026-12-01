<script lang="ts">
  import { useToast, Button, TextField, NumberField, Section, Stack, Paragraph } from '../lib';
  import CodePanel from './CodePanel.svelte';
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
  A compact top-centered notification. Hover or focus to reveal the close button and pause
  dismissal. On touch devices the close button stays visible.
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
      ><Button onclick={() => toast.hide()}>Hide toast</Button></Stack
    >
    <Paragraph color="subdued">Last notification: {lastMessage}</Paragraph>
  </Stack></Section
>
<h2>Usage</h2>
<CodePanel {code} />
<h2>API</h2>
<ul>
  <li>
    <code>useToast(defaultOptions?)</code>: call during component initialization. Automatically
    mounts a shared notification viewport and cleans up on destruction.
  </li>
  <li>
    <code>show(message, options?)</code>: replaces this caller’s message and returns its ID.
    Options: <code>duration</code>, <code>dismissLabel</code>, <code>onDismiss</code>.
  </li>
  <li>
    <code>hide(id?)</code>: dismiss the current toast. <code>destroy()</code> disposes explicitly.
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
