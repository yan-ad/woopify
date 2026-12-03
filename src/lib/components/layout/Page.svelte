<script lang="ts">
  import { getContext, setContext } from 'svelte';
  import type { Snippet } from 'svelte';
  import type { ChildrenProps, Size } from '../../types';
  import { get } from 'svelte/store';
  import {
    pageHeaderContext,
    nestedPageContext,
    type PageHeaderContext,
  } from './page-header-context';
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
  const parentHeader = getContext<PageHeaderContext | undefined>(pageHeaderContext);
  const nested = getContext<boolean>(nestedPageContext) ?? false;
  // Retain AppRoot context through wrappers and nested Pages, but only register the outer Page.
  setContext(nestedPageContext, true);
  const owner = Symbol('page');
  $effect(() => {
    if (!parentHeader || nested) return;
    const header = { owner, heading, breadcrumbActions, primaryAction, secondaryActions };
    parentHeader.set(header);
    return () => {
      if (get(parentHeader)?.owner === owner) parentHeader.set(undefined);
    };
  });
</script>

<div {id} class="page" data-size={inlineSize} class:in-app={!!parentHeader}>
  {#if !parentHeader}
    {#if breadcrumbActions}<nav aria-label="Breadcrumb">{@render breadcrumbActions()}</nav>{/if}
    <header>
      <div class="title">
        {#if heading}<span class="compact-title" aria-hidden="true">{heading}</span>{/if}
      </div>
      <div class="actions">{@render secondaryActions?.()}{@render primaryAction?.()}</div>
    </header>
  {/if}
  {#if heading || accessory}<div class="page-heading">
      {#if heading}<h1 class:visually-hidden={!!parentHeader}>
          {heading}
        </h1>{/if}{@render accessory?.()}
    </div>{/if}
  {@render supplementalStart?.()}
  <div class="columns" class:with-aside={!!aside && inlineSize === 'base'}>
    <div class="main">{@render children?.()}</div>
    {#if aside && inlineSize === 'base'}<aside>{@render aside()}</aside>{/if}
  </div>
</div>

<style>
  @reference 'tailwindcss';
  .page {
    @apply text-[#101010];
    font-size: 0.8125rem;
    line-height: 20px;
    letter-spacing: -0.01em;
    box-sizing: border-box;
    max-inline-size: 1200px;
    margin-inline: auto;
    padding-block-end: 16px;
    inline-size: 100%;
  }
  .page.in-app {
    padding-block-end: 0;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
    margin-inline: 0;
  }
  .in-app .columns {
    padding-inline: 0;
  }
  .in-app .page-heading {
    padding: 0;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .page:not(.in-app)[data-size='small'] {
    max-inline-size: 720px;
  }
  .page:not(.in-app)[data-size='large'] {
    max-inline-size: none;
  }
  header,
  .title,
  .actions {
    @apply flex flex-wrap items-center gap-3;
  }
  header {
    @apply justify-between;
    padding: 12px 4px 12px 16px;
    margin-block-end: 8px;
  }
  h1 {
    margin: 0;
    font-size: 1.625rem;
    line-height: 32px;
    font-weight: 500;
    letter-spacing: -0.02em;
  }
  .compact-title {
    font-weight: 500;
    line-height: 28px;
    letter-spacing: -0.02em;
  }
  .page-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    padding: 0 32px 12px;
  }
  .columns {
    display: grid;
    gap: 16px 48px;
    padding-inline: 32px;
    min-inline-size: 0;
  }
  .main,
  aside {
    min-inline-size: 0;
    padding-block-start: 1px;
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
    .columns {
      padding-inline: 16px;
    }
    .page-heading {
      padding-inline: 16px;
    }
  }
</style>
