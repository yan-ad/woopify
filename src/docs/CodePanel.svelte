<script lang="ts">
  import { onDestroy } from 'svelte';
  import Icon from '../lib/components/content/Icon.svelte';
  import { highlight } from './highlight';
  import type { ThemedToken } from 'shiki';
  let {
    code,
    language = 'svelte',
  }: { code: string; language?: 'svelte' | 'bash' | 'typescript' | 'php' } = $props();
  let tokens = $state<ThemedToken[][] | undefined>();
  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const lines = $derived(code.split(/\r?\n/));
  $effect(() => {
    const text = code,
      lang = language;
    let active = true;
    tokens = undefined;
    void highlight(text, lang)
      .then((result) => {
        if (active) tokens = result;
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      clearTimeout(timer);
      copied = true;
      timer = setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
  onDestroy(() => clearTimeout(timer));
</script>

<div class="code-panel docs-code-theme">
  <div class="bar docs-panel-toolbar">
    <span
      >{language === 'svelte'
        ? 'Svelte'
        : language === 'php'
          ? 'PHP'
          : language === 'typescript'
            ? 'TypeScript'
            : 'Shell'}</span
    ><button
      type="button"
      aria-label={copied ? 'Copied' : 'Copy code'}
      title={copied ? 'Copied' : 'Copy code'}
      onclick={copy}><Icon type={copied ? 'check' : 'clipboard'} size="small" /></button
    >
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Scrollable source code must be keyboard accessible.) -->
  <pre
    tabindex="0"
    aria-label={`${language === 'svelte' ? 'Svelte' : language === 'php' ? 'PHP' : language === 'typescript' ? 'TypeScript' : 'Shell'} source code`}><code
      >{#each lines as line, index}<span class="code-line"
          ><span class="line-number" aria-hidden="true">{index + 1}</span><span class="line-content"
            >{#if tokens?.[index]}{#each tokens[index] as token}<span style:color={token.color}
                  >{token.content}</span
                >{/each}{:else}{line}{/if}{'\n'}</span
          ></span
        >{/each}</code
    ></pre>
</div>

<style>
  .code-panel {
    min-width: 0;
    max-width: 100%;
    align-self: stretch;
    border: 1px solid var(--woopify-code-border, #b7d4d7);
    border-radius: 8px;
    background: var(--woopify-code-background, #2e4a4d);
    color: var(--woopify-code-foreground, #c8e6df);
    font-family: 'JetBrains Mono', ui-monospace, monospace;
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 36px;
    box-sizing: border-box;
    margin: 3px;
    padding-inline-start: 8px;
    border-radius: 4px;
    background: var(--woopify-code-header, #233c3f);
    font-size: 12px;
  }
  button {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 0;
    border-inline-start: 3px solid var(--woopify-code-background, #2e4a4d);
    border-radius: 0 4px 4px 0;
    color: inherit;
    background: transparent;
    cursor: pointer;
  }
  button :global(span) {
    color: inherit !important;
  }
  button:focus-visible,
  pre:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: -2px;
  }
  pre {
    margin: 0;
    padding: 12px;
    overflow: auto;
    max-height: 400px;
    tab-size: 2;
    font:
      12px/1.7 'JetBrains Mono',
      ui-monospace,
      monospace;
  }
  code {
    font: inherit;
  }
  .code-line {
    display: flex;
    min-height: 1.7em;
  }
  .line-number {
    flex: none;
    min-width: 3ch;
    margin-inline-end: 16px;
    color: var(--woopify-code-foreground, #8bb8bd);

    text-align: end;
    user-select: none;
  }
  .line-content {
    flex: none;
  }
</style>
