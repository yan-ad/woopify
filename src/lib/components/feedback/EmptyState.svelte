<script module lang="ts">
  import type { Snippet } from 'svelte';

  /** Shared props for components that render children. */
  export interface ChildrenProps {
    children?: Snippet;
    id?: string;
  }

  export interface EmptyStateProps extends ChildrenProps {
    /** Plain-text heading (why it's empty). */
    heading?: string;
    /** A single icon (svg) or image shown above the heading. */
    graphic?: Snippet;
    /**
     * How the graphic is laid out. `icon` = 20px box, 16px glyph, 8px gap below.
     * `image` = natural size (max 100% wide), no gap. Default `auto` detects it:
     * an `<img>`/`<picture>` means image, anything else means icon.
     */
    graphicType?: 'auto' | 'icon' | 'image';
    /** Supporting text under the heading (text and links). */
    subheading?: Snippet;
    /** One primary button/link. Styled as Polaris primary. */
    primaryAction?: Snippet;
    /** One secondary button/link, shown before the primary. Styled as Polaris secondary. */
    secondaryActions?: Snippet;
  }
</script>

<script lang="ts">
  import { getContext } from 'svelte';
  import { tableBodyContext } from '../layout/table-context';
  const inTableBody = getContext<boolean>(tableBodyContext) ?? false;
  let {
    children,
    id,
    heading,
    graphic,
    graphicType = 'auto',
    subheading,
    primaryAction,
    secondaryActions,
  }: EmptyStateProps = $props();

  let graphicEl = $state<HTMLDivElement>();
  let detected = $state<'icon' | 'image'>('icon');
  $effect(() => {
    if (graphicType !== 'auto' || !graphicEl) return;
    const check = () => (detected = graphicEl?.querySelector('img, picture') ? 'image' : 'icon');
    check();
    const mo = new MutationObserver(check);
    mo.observe(graphicEl, { childList: true, subtree: true });
    return () => mo.disconnect();
  });
  const isIcon = $derived((graphicType === 'auto' ? detected : graphicType) === 'icon');

  const hasText = $derived(!!subheading || !!children);
  const hasActions = $derived(!!primaryAction || !!secondaryActions);
</script>

{#snippet content()}
  <div {id} class="empty-state">
    {#if graphic}
      <div bind:this={graphicEl} class="graphic" class:is-icon={isIcon}>{@render graphic()}</div>
    {/if}

    <div class="stack">
      <div class="text-content">
        {#if heading}<h2 class="heading">{heading}</h2>{/if}
        {#if hasText}
          <div class="subheading">{@render subheading?.()}{@render children?.()}</div>
        {/if}
      </div>

      {#if hasActions}
        <div class="actions">
          {#if secondaryActions}<div class="action secondary">
              {@render secondaryActions()}
            </div>{/if}
          {#if primaryAction}<div class="action primary">{@render primaryAction()}</div>{/if}
        </div>
      {/if}
    </div>
  </div>
{/snippet}
{#if inTableBody}<tr class="empty-state-row"
    ><td class="empty-state-cell" colspan="1000">{@render content()}</td></tr
  >{:else}{@render content()}{/if}

<style>
  /* Values measured from Polaris `s-empty-state` (polaris-2.0.js, App Home admin). */
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-block: 20px;
    box-sizing: border-box;
    font-family:
      Inter, 'Noto Sans Arabic', 'Noto Sans Hebrew', ui-sans-serif, system-ui, sans-serif;
    font-size: 13px;
    line-height: 20px;
    letter-spacing: -0.13px;
    font-weight: 400;
    color: #101010;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .empty-state *,
  .empty-state *::before,
  .empty-state *::after {
    box-sizing: border-box;
  }

  /* graphic */
  .graphic {
    display: flex;
    align-items: center;
    justify-content: center;
    max-inline-size: 100%;
  }
  .graphic :global(img) {
    display: block;
    max-inline-size: 100%;
    block-size: auto;
    object-fit: contain;
  }
  .graphic.is-icon {
    inline-size: 20px;
    block-size: 20px;
    margin-block-end: 8px;
    color: #101010;
  }
  .graphic.is-icon :global(svg) {
    display: block;
    inline-size: 16px;
    block-size: 16px;
    flex: none;
  }

  /* text + actions: 400px column, 16px apart */
  .stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    max-inline-size: 400px;
    inline-size: 100%;
  }
  .text-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    text-align: center;
  }
  .heading {
    display: block;
    margin: 0;
    font-size: 15px;
    line-height: 22px;
    font-weight: 500;
    letter-spacing: -0.13px;
    color: #101010;
  }
  .subheading {
    color: #4a4a4a;
    font-size: 13px;
    line-height: 20px;
  }
  .subheading :global(p) {
    margin: 0;
  }

  /* actions: secondary then primary, 8px apart */
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .action {
    display: contents;
  }

  .action :global(:is(button, a[href], [role='button'])) {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-block-size: 28px;
    padding: 6px 12px;
    border-radius: 9999px;
    font-family: inherit;
    font-size: 12px;
    line-height: 16px;
    font-weight: 500;
    letter-spacing: -0.12px;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color 400ms cubic-bezier(0.2, 0.8, 0, 1),
      box-shadow 400ms cubic-bezier(0.2, 0.8, 0, 1),
      transform 400ms cubic-bezier(0.2, 0.8, 0, 1);
  }
  .action :global(:is(button, a[href], [role='button']) svg) {
    inline-size: 16px;
    block-size: 16px;
    flex: none;
  }
  .action :global(:is(button, a[href], [role='button']):focus-visible) {
    outline: 2px solid #447fff;
    outline-offset: 1px;
  }
  .action
    :global(:is(button, a[href], [role='button']):active:not(:disabled, [aria-disabled='true'])) {
    transform: scale(0.97);
  }
  .action :global(:is(button, [role='button']):is(:disabled, [aria-disabled='true'])) {
    opacity: 0.5;
    cursor: default;
  }

  /* secondary */
  .secondary :global(:is(button, a[href], [role='button'])) {
    background-color: #ebebeb;
    color: #101010;
  }
  .secondary
    :global(
      :is(button, a[href], [role='button']):is(:hover, :focus-visible, [aria-expanded='true']):not(
          :disabled,
          [aria-disabled='true']
        )
    ) {
    background-color: #dddddd;
  }

  /* primary */
  .primary :global(:is(button, a[href], [role='button'])) {
    color: var(--woopify-primary-foreground, #fff);
    background-color: var(--woopify-primary, #101010);
    background-image:
      radial-gradient(50% 50% at 50% 0%, rgba(255, 255, 255, 0.2) 0%, rgba(0, 0, 0, 0) 100%),
      radial-gradient(
        49.59% 37.11% at 50.41% 101.56%,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(0, 0, 0, 0) 66.46%
      );
    box-shadow:
      0 1px 0.5px -0.5px rgba(0, 0, 0, 0.13),
      0 1px 2px -0.5px rgba(0, 0, 0, 0.13),
      0 4px 6px -2px rgba(0, 0, 0, 0.13),
      0 2px 3px -1.5px rgba(0, 0, 0, 0.13),
      inset 0 0 4px 1px var(--woopify-primary, #101010),
      inset 0 0 4px 2px rgba(255, 255, 255, 0.1),
      inset 0 0 12px -6px rgba(255, 255, 255, 0.75);
  }
  .primary
    :global(
      :is(button, a[href], [role='button']):is(:hover, :focus-visible, [aria-expanded='true']):not(
          :disabled,
          [aria-disabled='true']
        )
    ) {
    background-color: var(--woopify-primary-hover, #0a0a0a);
  }

  .primary
    :global(:is(button, a[href], [role='button']):active:not(:disabled, [aria-disabled='true'])) {
    background-color: var(--woopify-primary-pressed, #0a0a0a);
  }

  @media (prefers-reduced-motion: reduce) {
    .action :global(:is(button, a, [role='button'])) {
      transition: none;
    }
  }
</style>
