<script module lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  export interface CollapsibleProps extends ChildrenProps {
    heading?: string;
    trigger?: Snippet;
    open?: boolean;
    defaultOpen?: boolean;
    disabled?: boolean;
    onopenchange?: (open: boolean) => void;
  }
</script>

<script lang="ts">
  import Icon from '../content/Icon.svelte';
  let {
    id,
    heading,
    trigger,
    children,
    defaultOpen = false,
    open = $bindable(defaultOpen),
    disabled = false,
    onopenchange,
  }: CollapsibleProps = $props();
</script>

<details
  {id}
  class="woopify-collapsible"
  {open}
  class:disabled
  ontoggle={(event) => {
    const next = (event.currentTarget as HTMLDetailsElement).open;
    if (open !== next) {
      open = next;
      onopenchange?.(next);
    }
  }}
>
  <summary
    aria-disabled={disabled || undefined}
    onclick={(event) => {
      if (disabled) event.preventDefault();
    }}
  >
    <span class="heading"
      >{#if trigger}{@render trigger()}{:else}{heading}{/if}</span
    >
    <span class="chevron" aria-hidden="true"><Icon type="chevron-down" /></span>
  </summary>
  <div class="content"><div class="body">{@render children?.()}</div></div>
</details>

<style>
  .woopify-collapsible {
    box-sizing: border-box;
    min-inline-size: 0;
    inline-size: 100%;
    border: 1px solid #dedede;
    border-radius: 10px;
    background: #fff;
    color: #101010;
    font: 13px/20px var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-block-size: 32px;
    box-sizing: border-box;
    padding: 6px;
    list-style: none;
    cursor: pointer;
    border-radius: inherit;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::marker {
    content: '';
  }
  summary:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 2px;
  }
  summary:hover:not([aria-disabled='true']) {
    background: #f7f7f7;
  }
  .heading {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    font-weight: 500;
  }
  .chevron {
    display: inline-flex;
    flex: none;
    transition: transform 180ms ease;
  }
  details[open] > summary .chevron {
    transform: rotate(180deg);
  }
  .content {
    padding-inline: 6px;
  }
  .body {
    padding-block: 10px 8px;
    border-block-start: 1px solid #f2f2f2;
  }
  .disabled > summary {
    color: #a6a6a6;
    cursor: not-allowed;
  }
  @supports (interpolate-size: allow-keywords) and (content-visibility: hidden) {
    .woopify-collapsible {
      interpolate-size: allow-keywords;
    }
    .woopify-collapsible::details-content {
      block-size: 0;
      overflow: clip;
      transition:
        block-size 200ms ease,
        content-visibility 200ms allow-discrete;
    }
    .woopify-collapsible[open]::details-content {
      block-size: auto;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .chevron,
    .woopify-collapsible::details-content {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .woopify-collapsible {
      border-color: CanvasText;
    }
  }
</style>
