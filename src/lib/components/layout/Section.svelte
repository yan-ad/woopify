<script module lang="ts">
  import type { Snippet } from 'svelte';

  /** Context key holding the current heading level (h2…h6). Nested Sections go one level deeper. */
  export const headingContext = Symbol('section-heading-level');

  /** Shared by any component that renders children and accepts an id. */
  export interface ChildrenProps {
    /** Content of the card body. */
    children?: Snippet;
    /** id on the <section> element. */
    id?: string;
  }

  export type SectionPadding = 'base' | 'none';

  export interface SectionProps extends ChildrenProps {
    /** Title above the card. Rendered as h2 (or deeper when nested). */
    heading?: string;
    /** Secondary line under the heading. */
    subheading?: string;
    /** Use when there is no visible heading; overrides aria-labelledby. */
    accessibilityLabel?: string;
    /** 'base' = 16px inside the card, 'none' = edge-to-edge content (lists, tables). Default 'base'. */
    padding?: SectionPadding;
    /** Inline element after the heading, e.g. a badge. */
    accessory?: Snippet;
    /** Icon before the heading (aria-hidden). */
    graphic?: Snippet;
    /** Main action on the right of the header. */
    primaryAction?: Snippet;
    /** Extra actions, rendered before the primary action. */
    secondaryActions?: Snippet;
    /** Supplemental content, rendered first in the actions area (e.g. a status, a link). */
    supplemental?: Snippet;
  }
</script>

<script lang="ts">
  import { getContext, setContext } from 'svelte';
  import { menuContext } from './menu-context';
  import { surfaceContext } from './surface-context';

  let {
    children,
    id,
    heading,
    subheading,
    accessibilityLabel,
    padding = 'base',
    accessory,
    graphic,
    primaryAction,
    secondaryActions,
    supplemental,
  }: SectionProps = $props();

  const inMenu = getContext<boolean>(menuContext) ?? false;
  const level = Math.min(getContext<number>(headingContext) ?? 2, 6);
  setContext(headingContext, Math.min(level + 1, 6));
  const uid = $props.id();
  const nested = !!getContext<boolean>(surfaceContext);
  setContext(surfaceContext, true);
</script>

<section
  class:menu-section={inMenu}
  class:nested
  {id}
  aria-label={accessibilityLabel}
  aria-labelledby={!accessibilityLabel && heading ? uid : undefined}
>
  {#if heading || primaryAction || secondaryActions || supplemental}<header>
      <div class="titles">
        {#if heading}<div class="title">
            {#if graphic}<span aria-hidden="true">{@render graphic()}</span>{/if}<svelte:element
              this={'h' + level}
              id={uid}>{heading}</svelte:element
            >{@render accessory?.()}
          </div>{/if}{#if subheading}<p>{subheading}</p>{/if}
      </div>
      <div class="actions">
        {@render supplemental?.()}{@render secondaryActions?.()}{@render primaryAction?.()}
      </div>
    </header>{/if}
  <div class="body" class:padded={padding === 'base'}>{@render children?.()}</div>
</section>

<style>
  .body > :global(:is(h1, h2, h3, h4, h5, h6):not(:last-child)) {
    margin-block-end: 12px;
  }
  @reference 'tailwindcss';
  section {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    min-inline-size: 0;
    inline-size: 100%;
    max-inline-size: 100%;
    box-sizing: border-box;
    flex: 1 1 auto;
    align-self: stretch;
  }
  header {
    @apply flex flex-wrap items-center justify-between;
    gap: 8px 16px;
    padding-block-start: 16px;
    margin-block-end: 12px;
  }
  .titles {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-block-size: 28px;
    min-inline-size: 0;
    flex: 1;
  }
  .title,
  .actions {
    @apply flex flex-wrap items-center gap-2;
  }
  .title :is(h2, h3, h4, h5, h6) {
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 500;
    line-height: 22px;
    letter-spacing: -0.01em;
  }
  p {
    margin: 4px 0 0;
    color: #4a4a4a;
    font-size: 0.8125rem;
  }
  .body {
    overflow: clip;
    display: flow-root;
    background: #fff;
    /* Pixel-matched to the reference: 20px corners, a tight 2px edge shadow
       (acts as the border, no 1px line) + a soft 24px drop shadow, 3px down. */
    border-radius: 20px;
    box-shadow:
      0 0 2px rgba(0, 0, 0, 0.23),
      0 3px 24px rgba(0, 0, 0, 0.06);
    min-inline-size: 0;
  }
  .actions:empty {
    display: none;
  }
  .padded {
    padding: 16px;
  }
  .body > :global(* + *) {
    margin-block-start: 16px;
  }
  .body > :global(section.nested:not(:first-child)) {
    margin-block-start: 24px;
  }
  .nested > header {
    padding-block-start: 0;
    margin-block-end: 16px;
  }
  .nested > header .titles {
    min-block-size: 20px;
  }
  .nested > header .title :is(h2, h3, h4, h5, h6) {
    font-size: 0.8125rem;
    line-height: 20px;
  }
  .nested > .body {
    box-shadow: none;
    border: 0;
    border-radius: 0;
    padding: 0;
    background: transparent;
    overflow: visible;
  }
  .menu-section {
    inline-size: auto;
    flex: none;
  }
  .menu-section > header {
    padding: 6px 8px 2px;
    margin: 0;
  }
  .menu-section > header .titles {
    min-block-size: 20px;
  }
  .menu-section > header .title :is(h2, h3, h4, h5, h6) {
    color: #616161;
    font-size: 12px;
    font-weight: 400;
    line-height: 20px;
  }
  .menu-section > .body {
    display: flex;
    flex-direction: column;
    gap: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
    overflow: visible;
  }
  .menu-section > .body > :global(*) {
    margin-block-start: 0;
  }
  .menu-section + .menu-section {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #f2f2f2;
  }
</style>
