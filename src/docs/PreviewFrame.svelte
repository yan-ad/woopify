<script lang="ts">
  import { onDestroy, type Snippet } from 'svelte';
  import Icon from '../lib/components/content/Icon.svelte';
  let { children }: { children: Snippet } = $props();
  const uid = $props.id();
  let expanded = $state(false);
  let home: HTMLDivElement;
  let canvas: HTMLDivElement;
  let destination: HTMLDivElement;
  let dialog: HTMLDialogElement;
  function restore() {
    if (canvas && home) home.appendChild(canvas);
    expanded = false;
  }
  function expand() {
    destination.appendChild(canvas);
    dialog.showModal();
    expanded = true;
  }
  onDestroy(restore);
</script>

<div class="preview-panel docs-code-theme">
  <div class="preview-toolbar docs-panel-toolbar">
    <span class="preview-title"><Icon type="code" />Preview</span>
    <button
      type="button"
      class="expand-preview"
      aria-label="Expand preview"
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={`${uid}-expanded`}
      onclick={expand}><Icon type="expand" /></button
    >
  </div>
  <div class="preview-home" bind:this={home}>
    <div class="preview-canvas" bind:this={canvas}>{@render children()}</div>
  </div>
</div>
<dialog
  id={`${uid}-expanded`}
  bind:this={dialog}
  class="expanded-preview docs-code-theme"
  aria-label="Expanded component preview"
  onclose={restore}
>
  <button
    type="button"
    class="close-preview"
    aria-label="Close preview"
    onclick={() => dialog.close()}><Icon type="x" /></button
  >
  <div class="expanded-content" bind:this={destination}></div>
</dialog>

<style>
  .preview-panel {
    min-inline-size: 0;
    padding: 3px;
    border: 1px solid var(--woopify-code-border);
    border-radius: 8px;
    background: var(--woopify-code-background);
    color: var(--woopify-code-foreground);
    display: flex;
    flex-direction: column;
  }
  .preview-toolbar {
    display: flex;
    gap: 3px;
    block-size: 36px;
    flex: none;
    margin-block-end: 3px;
    font:
      12px/20px 'JetBrains Mono',
      ui-monospace,
      monospace;
  }
  .preview-title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    padding-inline: 8px;
    border-radius: 4px;
    background: var(--woopify-code-header);
  }
  button {
    display: grid;
    place-items: center;
    inline-size: 36px;
    block-size: 36px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    background: var(--woopify-code-header);
    color: var(--woopify-code-foreground);
    cursor: pointer;
  }
  button:hover {
    background: var(--woopify-code-background);
  }
  button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -3px;
  }
  .preview-home {
    display: flex;
    flex: 1;
    min-inline-size: 0;
  }
  .preview-canvas {
    display: flex;
    flex: 1;
    min-inline-size: 0;
    background: white;
    border-radius: 4px;
    color: #101010;
  }
  .expanded-preview {
    box-sizing: border-box;
    inline-size: min(1200px, calc(100vw - 48px));
    block-size: min(900px, calc(100dvh - 48px));
    max-inline-size: calc(100vw - 24px);
    max-block-size: calc(100dvh - 24px);
    margin: auto;
    padding: 48px 24px 24px;
    border: 1px solid var(--woopify-code-border);
    border-radius: 16px;
    background: white;
    color: #101010;
    overflow: auto;
  }
  .expanded-preview:modal {
    overscroll-behavior: contain;
  }
  .expanded-preview::backdrop {
    background: #0008;
    overflow: hidden;
    overscroll-behavior: contain;
  }
  .close-preview {
    position: absolute;
    inset-block-start: 8px;
    inset-inline-end: 8px;
  }
  .expanded-content {
    display: flex;
    min-block-size: 100%;
  }
  .expanded-content :global(.preview-canvas) {
    inline-size: 100%;
  }
  .preview-toolbar :global(svg) {
    inline-size: 16px;
    block-size: 16px;
  }
</style>
