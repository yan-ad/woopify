<script module lang="ts">
  import type { Snippet } from 'svelte';
  import type { ChildrenProps } from '../../types';
  import type { Command } from './commands';

  export type ChipColor = 'subdued' | 'base' | 'strong';
  export interface ClickableChipProps extends ChildrenProps {
    accessibilityLabel?: string;
    disabled?: boolean;
    hidden?: boolean;
    removable?: boolean;
    color?: ChipColor;
    href?: string;
    commandFor?: string;
    command?: Command;
    interestFor?: string;
    graphic?: Snippet;
    onclick?: (event: MouseEvent) => void;
    onremove?: (event: Event) => void;
    onafterhide?: () => void;
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import Link from './Link.svelte';
  let {
    children,
    id,
    accessibilityLabel,
    disabled = false,
    hidden = $bindable(false),
    removable = false,
    color = 'base',
    href,
    commandFor,
    command = '--auto',
    interestFor,
    graphic,
    onclick,
    onremove,
    onafterhide,
  }: ClickableChipProps = $props();

  async function remove() {
    if (disabled || hidden) return;
    const event = new Event('remove', { cancelable: true });
    onremove?.(event);
    if (event.defaultPrevented) return;
    hidden = true;
    await tick();
    onafterhide?.();
  }
</script>

{#if !hidden}
  <span
    {id}
    class="chip"
    data-color={color === 'subdued' ? 'subdued' : 'base'}
    class:disabled
    class:has-graphic={!!graphic}
    class:has-remove={removable}
    role={removable ? 'group' : undefined}
    aria-label={removable ? accessibilityLabel : undefined}
    aria-disabled={disabled || undefined}
  >
    {#snippet body()}
      {#if graphic}<span class="graphic" aria-hidden="true">{@render graphic()}</span>{/if}<span
        class="content">{@render children?.()}</span
      >
    {/snippet}
    {#if disabled}<span class="content-static">{@render body()}</span>
    {:else}<Link
        {accessibilityLabel}
        {href}
        {commandFor}
        {command}
        {interestFor}
        {onclick}
        tone="neutral">{@render body()}</Link
      >{/if}
    {#if removable}<button
        type="button"
        class="remove"
        {disabled}
        aria-label={accessibilityLabel ? `Remove ${accessibilityLabel}` : 'Remove filter'}
        onclick={remove}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"
          ><path d="m4.75 4.75 6.5 6.5" /><path d="m4.75 11.254 6.5-6.504" /></svg
        >
      </button>{/if}
  </span>
{/if}

<style>
  .chip {
    --chip-bg: #0000000d;
    --chip-bg-hover: #00000014;
    --chip-bg-active: #00000021;
    --chip-icon: #4a4a4a;
    --chip-remove: #606060;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    block-size: 20px;
    min-inline-size: 0;
    max-inline-size: 100%;
    padding: 2px 8px;
    border: 0;
    border-radius: 8px;
    background-color: var(--chip-bg);
    color: #4a4a4a;
    font-family:
      ShopifyInter, Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui,
      sans-serif;
    font-size: 12px;
    line-height: 18px;
    letter-spacing: -0.06px;
    font-weight: 500;
    white-space: nowrap;
    vertical-align: middle;
    cursor: pointer;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
  .chip *,
  .chip *::before,
  .chip *::after {
    box-sizing: border-box;
  }
  .chip[data-color='subdued'] {
    --chip-bg: #fff;
    --chip-bg-hover: #ebebeb;
    --chip-bg-active: #ddd;
    --chip-icon: #606060;
    font-weight: 400;
    box-shadow: inset 0 0 0 1px #ddd;
  }
  .chip.has-graphic {
    padding-inline-start: 4px;
  }
  .chip.has-remove {
    padding-inline-end: 2px;
  }
  .chip:hover,
  .chip:has(> :global(:is(a, button):not(.remove):focus)) {
    background-color: var(--chip-bg-hover);
  }
  .chip:has(> :global(:is(a, button):not(.remove):active)) {
    background-color: var(--chip-bg-active);
  }
  .chip:has(> :global(:is(a, button):not(.remove):focus-visible)) {
    outline: 2px solid #447fff;
    outline-offset: 1px;
  }
  .chip:has(.remove:hover) {
    background-color: var(--chip-bg);
  }
  .chip.disabled,
  .chip.disabled:hover {
    --chip-icon: #a6a6a6;
    --chip-remove: #a6a6a6;
    background-color: #00000008;
    color: #a6a6a6;
    font-weight: 400;
    box-shadow: none;
    cursor: default;
  }
  .chip.chip > :global(:is(a, button):not(.remove)),
  .content-static {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 0%;
    align-items: center;
    gap: 2px;
    min-inline-size: 0;
    padding: 0;
    margin: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-decoration: none;
    cursor: inherit;
    outline: 0;
  }
  .chip.chip > :global(:is(a, button):not(.remove):is(:hover, :focus, :active, :visited)) {
    color: inherit;
    background: transparent;
    text-decoration: none;
    outline: 0;
  }
  .graphic {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 20px;
    block-size: 20px;
    color: var(--chip-icon);
  }
  .graphic :global(svg) {
    display: block;
    inline-size: 16px;
    block-size: 16px;
  }
  .content {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: inherit;
  }
  .remove {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 16px;
    padding: 0;
    border-radius: 6px;
    color: var(--chip-remove);
    cursor: pointer;
  }
  .remove:is(:hover, :active, :focus-visible) {
    color: #0a0a0a;
  }
  .remove:focus-visible {
    z-index: 1;
    outline: 2px solid #447fff;
    outline-offset: -1px;
  }
  .remove:disabled {
    cursor: default;
  }
  .remove svg {
    display: block;
    inline-size: 12px;
    block-size: 12px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  @media not ((min-width: 48rem) or (pointer: fine)) {
    .chip {
      gap: 4px;
      block-size: 24px;
    }
    .chip.chip > :global(:is(a, button):not(.remove)),
    .content-static {
      gap: 4px;
    }
    .chip.has-graphic {
      padding-inline-start: 6px;
    }
    .chip.has-remove {
      padding-inline-end: 4px;
    }
  }
</style>
