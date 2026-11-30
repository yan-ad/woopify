<script lang="ts">
  import { onDestroy, type Snippet } from 'svelte';
  import Icon from '../lib/components/content/Icon.svelte';

  interface Props {
    children: Snippet;
    properties: Snippet;
    /** Markup displayed in the code panel, without imports or script content. */
    code: string;
    /** Complete source to copy; defaults to the displayed markup. */
    copyCode?: string;
    compact?: boolean;
    previewWidth?: string;
    title?: string;
    centered?: boolean;
    onreset?: () => void;
  }

  let {
    children,
    properties,
    code,
    copyCode,
    compact = false,
    previewWidth = '320px',
    title = 'Component properties',
    centered = false,
    onreset,
  }: Props = $props();

  let copied = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  const lines = $derived(code.split(/\r?\n/));

  async function copy() {
    try {
      await navigator.clipboard.writeText(copyCode ?? code);
      clearTimeout(copyTimer);
      copied = true;
      copyTimer = setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }

  function preventNavigation(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('a[href]')) {
      event.preventDefault();
    }
  }

  onDestroy(() => clearTimeout(copyTimer));
</script>

<svelte:head>
  <link rel="stylesheet" href="https://cdn.shopify.com/static/fonts/shopifyinter/v0/styles.css" />
</svelte:head>

<div class="playground">
  <div class="example">
    <div class="canvas">
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Delegated default prevention keeps preview links and forms on this page without changing control behavior.) -->
      <div
        class="preview"
        class:compact
        class:centered
        style:inline-size={previewWidth}
        onclick={preventNavigation}
        onsubmit={(event) => event.preventDefault()}
      >
        {@render children()}
      </div>
    </div>
    <div class="code">
      <div class="bar">
        <span>Svelte</span>
        <button
          type="button"
          onclick={copy}
          aria-label={copied ? 'Copied' : 'Copy code'}
          title={copied ? 'Copied' : 'Copy code'}
        >
          <Icon type={copied ? 'check' : 'clipboard'} size="small" />
        </button>
      </div>
      <pre><code
          >{#each lines as line, index}<span class="code-line"
              ><span class="line-number" aria-hidden="true">{index + 1}</span><span
                >{line || '\n'}</span
              ></span
            >{/each}</code
        ></pre>
    </div>
  </div>
  <aside aria-label={title}>
    <div class="properties-heading">
      <h3>{title}</h3>
      {#if onreset}<button type="button" class="reset" onclick={onreset}>Reset</button>{/if}
    </div>
    {@render properties()}
  </aside>
</div>

<style>
  .properties-heading {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .properties-heading .reset {
    width: auto;
    padding: 0;
    border: 0;
    color: #4b689f;
    font: inherit;
    font-size: 11px;
  }
  .preview.centered {
    display: grid;
    justify-items: center;
  }
  .playground {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 240px;
    grid-template-rows: minmax(0, 1fr);
    gap: 12px;
    min-inline-size: 0;
    padding: 12px;
    background: white;
  }

  .example {
    display: grid;
    grid-template-rows: minmax(320px, 1fr) auto;
    gap: 12px;
    min-inline-size: 0;
  }

  .canvas {
    display: flex;
    align-items: safe center;
    justify-content: safe center;
    min-inline-size: 0;
    min-block-size: 320px;
    padding: 24px;
    box-sizing: border-box;
    overflow: auto;
    background: white;
    border: 1px solid #e2e2e5;
    border-radius: 8px;
    box-shadow:
      0 1px 3px #00000008,
      0 8px 24px #00000004;
  }

  .preview {
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
    font-size: 13px;
    line-height: 20px;
    min-inline-size: 0;
    max-inline-size: 100%;
  }

  .preview.compact {
    max-inline-size: min(240px, 100%);
  }

  .code {
    min-inline-size: 0;
    background: var(--woopify-code-background, #2e4a4d);
    color: var(--woopify-code-foreground, #c8e6df);
    border: 1px solid var(--woopify-code-border, #b7d4d7);
    border-radius: 8px;
  }

  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-block-size: 28px;
    margin: 3px;
    padding-inline: 8px 0;
    border-radius: 4px;
    background: var(--woopify-code-header, #233c3f);
    font:
      12px ui-monospace,
      monospace;
    text-decoration: underline dotted #a5a5a5;
    text-underline-offset: 3px;
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 28px;
    block-size: 28px;
    font: inherit;
    color: inherit;
    border: 0;
    border-inline-start: 3px solid var(--woopify-code-background, #2e4a4d);
    background: transparent;
    cursor: pointer;
  }

  button :global(span) {
    color: var(--woopify-code-foreground, #a4dce7) !important;
  }

  pre {
    margin: 0;
    padding: 12px;
    overflow: auto;
    font:
      12px/1.6 ui-monospace,
      monospace;
  }

  code {
    font: inherit;
  }

  .code-line {
    display: flex;
    min-block-size: 1.6em;
  }

  .line-number {
    flex: 0 0 auto;
    min-inline-size: 2ch;
    margin-inline-end: 12px;
    color: var(--woopify-code-foreground, #8bb8bd);
    text-align: end;
    user-select: none;
  }

  aside {
    contain: size;
    min-inline-size: 0;
    min-block-size: 0;
    max-block-size: 400px;
    box-sizing: border-box;
    overflow: auto;
    padding: 12px;
    border: 1px solid #e2e2e5;
    border-radius: 8px;
    background: #fafafa;
    scrollbar-width: thin;
    overscroll-behavior: contain;
    box-shadow:
      0 1px 3px #00000008,
      0 8px 24px #00000004;
  }

  h3 {
    margin: 0 0 18px;
    color: #707579;
    font-size: 13px;
  }

  aside :global(label) {
    display: block;
    margin: 10px 0 4px;
    overflow-wrap: anywhere;
    font:
      11px/16px ui-monospace,
      monospace;
    text-decoration: underline dotted #a5a5a5;
    text-underline-offset: 3px;
  }

  aside :global(input:not([type='checkbox'])),
  aside :global(select),
  aside :global(textarea) {
    inline-size: 100%;
    min-inline-size: 0;
    max-inline-size: 100%;
    box-sizing: border-box;
    block-size: 28px;
    padding: 3px 7px;
    border: 1px solid #8a8e92;
    border-radius: 12px;
    background: white;
    color: #303030;
    font:
      12px system-ui,
      sans-serif;
  }

  aside :global(textarea) {
    min-block-size: 56px;
    resize: vertical;
  }

  aside :global(label.boolean) {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  aside :global(input[type='checkbox']) {
    margin: 0;
    accent-color: #e63946;
  }

  button:focus-visible,
  aside :global(:is(button, input, select, textarea):focus-visible) {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }

  @media (max-width: 760px) {
    .playground {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto;
    }

    aside {
      contain: none;
    }
  }
</style>
