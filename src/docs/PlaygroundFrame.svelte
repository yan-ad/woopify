<script lang="ts">
  import type { Snippet } from 'svelte';
  import CodePanel from './CodePanel.svelte';
  import PreviewFrame from './PreviewFrame.svelte';
  import Button from '../lib/components/actions/Button.svelte';

  interface Props {
    children: Snippet;
    properties: Snippet;
    /** Svelte source displayed in the shared code panel. */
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

  function preventNavigation(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('a[href]')) {
      event.preventDefault();
    }
  }
</script>

<div class="playground">
  <div class="example">
    <PreviewFrame
      ><div class="canvas">
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Delegated default prevention keeps preview links and forms on this page without changing control behavior.) -->
        <div
          class="preview"
          data-wordpress-admin="true"
          class:compact
          class:centered
          style:inline-size={previewWidth}
          onclick={preventNavigation}
          onsubmit={(event) => event.preventDefault()}
        >
          {@render children()}
        </div>
      </div>
    </PreviewFrame>
    <CodePanel code={copyCode ?? code} />
  </div>
  <aside aria-label={title}>
    <div class="properties-heading">
      <h3>{title}</h3>
      {#if onreset}<Button variant="tertiary" onclick={onreset}>Reset</Button>{/if}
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
    flex: 1;
  }

  .preview {
    font-family:
      Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    font-size: 13px;
    line-height: 20px;
    min-inline-size: 0;
    max-inline-size: 100%;
  }

  .preview.compact {
    max-inline-size: min(240px, 100%);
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

  aside :global(.field) {
    margin-block: 8px;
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
