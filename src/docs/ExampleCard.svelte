<script lang="ts">
  import PreviewTree from './PreviewTree.svelte';
  import type { PreviewNode } from './playground-model';
  import { exampleSource } from './example-source';
  import Icon from '../lib/components/content/Icon.svelte';
  let {
    example,
    index,
  }: {
    example: {
      title: string;
      description: string;
      nodes: (PreviewNode | string)[];
      warnings: string[];
      source: string;
    };
    index: number;
  } = $props();
  const uid = $props.id();
  let copied = $state(false);
  let expanded = $state(false);
  function namespace(node: PreviewNode | string): PreviewNode | string {
    if (typeof node === 'string') return node;
    const props = { ...node.props };
    for (const key of ['id', 'commandFor', 'interestFor'])
      if (typeof props[key] === 'string') props[key] = `${uid}-${props[key]}`;
    return { ...node, props, children: node.children.map(namespace) };
  }
  const nodes = $derived(example.nodes.map(namespace));
  const source = $derived(exampleSource(example.nodes));
  const markup = $derived(source.replace(/<script[\s\S]*?<\/script>\s*/g, '').trim());
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === 'Escape') expanded = false;
  }}
/>

<article aria-labelledby={`${uid}-heading`}>
  <h3 id={`${uid}-heading`}>{example.title}</h3>
  <p>{example.description}</p>
  <div class="example-columns" class:expanded>
    <div class="preview-panel">
      <div class="preview-toolbar">
        <span class="preview-title"><Icon type="code" />Preview</span>
        <button
          type="button"
          class="expand-preview"
          aria-label={expanded ? 'Restore preview' : 'Expand preview'}
          aria-expanded={expanded}
          aria-controls={`${uid}-preview`}
          onclick={() => (expanded = !expanded)}
        >
          <Icon type={expanded ? 'contract' : 'arrow-diagonal'} />
        </button>
      </div>
      <div id={`${uid}-preview`} class="example-preview" data-example-index={index}>
        <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events (Prevent example navigation without changing native control activation.) -->
        <div
          class="preview-content"
          class:badge-list={nodes.length > 0 &&
            nodes.every((node) => typeof node !== 'string' && node.name === 'Badge')}
          onclick={(event) => {
            if (event.target instanceof Element && event.target.closest('a[href]'))
              event.preventDefault();
          }}
          onsubmit={(event) => event.preventDefault()}
        >
          <svelte:boundary>
            {#each nodes as node}{#if typeof node === 'string'}{node}{:else}<PreviewTree
                  {node}
                />{/if}{/each}
            {#snippet failed(_error, reset)}<p role="alert">
                This reference example uses a combination not yet supported locally.
              </p>
              <button type="button" onclick={reset}>Retry preview</button>{/snippet}
          </svelte:boundary>
        </div>
      </div>
    </div>
    <div class="code-panel">
      <div class="bar">
        <span>Svelte</span><button
          type="button"
          aria-label={copied ? 'Copied' : 'Copy example code'}
          onclick={copy}><Icon type={copied ? 'check' : 'clipboard'} size="small" /></button
        >
      </div>
      <pre><code>{markup}</code></pre>
    </div>
  </div>
  {#if example.warnings.length}<details>
      <summary>Reference compatibility notes</summary>
      <ul>
        {#each example.warnings as warning}<li>{warning}</li>{/each}
      </ul>
      <a href={example.source} target="_blank" rel="noreferrer">Original reference</a>
    </details>{/if}
</article>

<style>
  .preview-content.badge-list {
    width: max-content;
    max-width: 100%;
    justify-items: start;
    gap: 0;
  }
  .example-columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
  }
  .preview-panel {
    min-width: 0;
    padding: 3px;
    border: 1px solid var(--woopify-code-border, #b7d4d7);
    border-radius: 8px;
    background: var(--woopify-code-background, #2e4a4d);
    color: var(--woopify-code-foreground, #c8e6df);
    align-self: stretch;
    display: flex;
    flex-direction: column;
  }
  .preview-toolbar {
    display: flex;
    gap: 4px;
    margin-bottom: 3px;
  }
  .preview-title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
    padding: 8px;
    border-radius: 4px;
    background: var(--woopify-code-header, #233c3f);
    font:
      14px/20px ui-monospace,
      monospace;
  }
  .preview-toolbar :global(svg) {
    width: 16px;
    height: 16px;
  }
  .preview-toolbar :global(span[aria-hidden]) {
    color: inherit !important;
  }
  .expand-preview {
    display: grid;
    place-items: center;
    width: 36px;
    padding: 8px;
    border-radius: 4px;
    background: var(--woopify-code-header, #233c3f);
  }
  .expand-preview:hover {
    filter: brightness(1.2);
  }
  .example-columns.expanded .preview-panel {
    grid-column: 1 / -1;
  }
  .example-columns.expanded .example-preview {
    min-height: min(70vh, 720px);
  }
  .example-columns.expanded .code-panel {
    grid-column: 1 / -1;
  }
  .example-columns .code-panel {
    margin-top: 0;
  }
  .example-columns pre {
    max-height: 400px;
  }
  @media (max-width: 760px) {
    .example-columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  article {
    margin-block-end: 36px;
    min-width: 0;
  }
  h3 {
    font-size: 17px;
    margin: 0 0 8px;
    font-weight: 600;
  }
  p {
    margin: 0 0 16px;
    color: #616161;
    font-size: 13px;
    line-height: 1.6;
  }
  .example-preview {
    display: grid;
    place-items: center;
    min-height: 240px;
    box-sizing: border-box;
    flex: 1;
    color: #101010;
    padding: 24px;
    background: white;
    border: 0;
    border-radius: 4px;
    overflow: auto;
  }
  .preview-content {
    display: grid;
    gap: 16px;
    justify-items: center;
    width: 100%;
    min-width: 0;
    font-family: Inter, system-ui, sans-serif;
    font-size: 13px;
    line-height: 20px;
  }
  .preview-content > :global(*) {
    max-width: 100%;
  }
  .preview-content > :global(section:has(.table-component)) {
    width: 100%;
  }
  .code-panel {
    margin-top: 12px;
    border: 1px solid var(--woopify-code-border, #b7d4d7);
    border-radius: 8px;
    background: var(--woopify-code-background, #2e4a4d);
    color: var(--woopify-code-foreground, #c8e6df);
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 3px;
    padding-left: 8px;
    background: var(--woopify-code-header, #233c3f);
    border-radius: 4px;
    font:
      12px ui-monospace,
      monospace;
  }
  button {
    border: 0;
    color: inherit;
    background: transparent;
    cursor: pointer;
    padding: 6px;
  }
  .bar button :global(span) {
    color: var(--woopify-code-foreground, #a4dce7) !important;
  }
  button:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  pre {
    margin: 0;
    padding: 8px 12px 12px;
    overflow: auto;
    font:
      12px/1.7 ui-monospace,
      monospace;
  }
  details {
    margin-top: 10px;
    color: #616161;
    font-size: 12px;
    line-height: 1.6;
  }
  .preview-content:has(:global(.calendar)) > :global(div) {
    inline-size: 100%;
  }
</style>
