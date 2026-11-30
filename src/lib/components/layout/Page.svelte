<script lang="ts">
  import { setContext } from 'svelte';
  import type { Snippet } from 'svelte';
  import type { ChildrenProps, Size } from '../../types';
  import { headingContext } from './heading-context';
  interface Props extends ChildrenProps {
    heading?: string;
    inlineSize?: Size;
    primaryAction?: Snippet;
    secondaryActions?: Snippet;
    accessory?: Snippet;
    aside?: Snippet;
    breadcrumbActions?: Snippet;
    supplementalStart?: Snippet;
  }
  let {
    children,
    id,
    heading,
    inlineSize = 'base',
    primaryAction,
    secondaryActions,
    accessory,
    aside,
    breadcrumbActions,
    supplementalStart,
  }: Props = $props();
  setContext(headingContext, 2);
</script>

<div {id} class="page" data-size={inlineSize}>
  {#if breadcrumbActions}<nav aria-label="Breadcrumb">{@render breadcrumbActions()}</nav>{/if}
  <header>
    <div class="title">
      {#if heading}<h1>{heading}</h1>{/if}{@render accessory?.()}
    </div>
    <div class="actions">{@render secondaryActions?.()}{@render primaryAction?.()}</div>
  </header>
  {@render supplementalStart?.()}
  <div class="columns" class:with-aside={!!aside && inlineSize === 'base'}>
    <div class="main">{@render children?.()}</div>
    {#if aside && inlineSize === 'base'}<aside>{@render aside()}</aside>{/if}
  </div>
</div>

<style>
  @reference 'tailwindcss';
  .page {
    @apply text-[#303030];
    box-sizing: border-box;
    max-inline-size: 1200px;
    margin-inline: auto;
    padding: 24px;
    inline-size: 100%;
  }
  .page[data-size='small'] {
    max-inline-size: 720px;
  }
  .page[data-size='large'] {
    max-inline-size: none;
  }
  header,
  .title,
  .actions {
    @apply flex flex-wrap items-center gap-3;
  }
  header {
    @apply justify-between;
    margin-block-end: 24px;
  }
  h1 {
    margin: 0;
    font-size: 1.5rem;
    line-height: 1.3;
    font-weight: 650;
    letter-spacing: -0.025em;
  }
  .columns {
    display: grid;
    gap: 24px;
    min-inline-size: 0;
  }
  .main,
  aside {
    min-inline-size: 0;
  }
  .with-aside {
    grid-template-columns: minmax(0, 1fr) minmax(220px, 300px);
  }
  nav {
    margin-block-end: 16px;
  }
  @media (max-width: 760px) {
    .with-aside {
      grid-template-columns: minmax(0, 1fr);
    }
    .page {
      padding: 16px;
    }
  }
</style>
