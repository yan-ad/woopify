<script module lang="ts">
  import type { IconSource } from '../content/icon-source';
  export interface AppRootMenuItem {
    label: string;
    icon?: IconSource;
    href?: string;
    disabled?: boolean;
    tone?: 'auto' | 'critical';
    onClick?: (event: MouseEvent) => void;
  }
  export interface AppRootBreadcrumb {
    label: string;
    href: string;
  }
</script>

<script lang="ts">
  import { onMount, setContext, type Snippet } from 'svelte';
  import { writable } from 'svelte/store';
  import { pageHeaderContext, nestedPageContext, type PageHeader } from './page-header-context';
  import type { ChildrenProps } from '../../types';
  import { safeHref } from '../../types';
  import Button from '../actions/Button.svelte';
  import BreadcrumbText from './BreadcrumbText.svelte';
  import Menu from '../actions/Menu.svelte';
  import Icon from '../content/Icon.svelte';
  import { installAppRootNavigation, wordpressPageHref } from './app-root-navigation';
  import { installAppRootTheme } from './app-root-theme';
  import { integrateWordPress, hideWordPressNotices } from './app-root-wordpress';
  let {
    children,
    id,
    title = 'Dashboard',

    logo,
    brand,
    homeHref,
    homeLabel = 'Home',
    breadcrumbs = [],
    backHref,
    backLabel = 'Back',
    onback,
    actions,
    moreActions,
    menuItems = [],
    moreActionsLabel = 'More actions',
    wordpress = true,
    hideAdminNotices = true,
    primaryColor = 'auto',
    navigationPages = [],
    onnavigate,
  }: ChildrenProps & {
    title?: string;
    titleHref?: string;
    /** Optional image; brand snippet takes precedence. */
    logo?: string;
    brand?: Snippet;
    /** Logo destination; defaults to first navigationPages entry, then current plugin page or /. */
    homeHref?: string;
    homeLabel?: string;
    breadcrumbs?: AppRootBreadcrumb[];
    backHref?: string;
    backLabel?: string;
    onback?: (event: MouseEvent) => void;
    actions?: Snippet;
    moreActions?: Snippet;
    menuItems?: AppRootMenuItem[];
    moreActionsLabel?: string;
    wordpress?: boolean;
    /** Hide external WordPress admin notices while mounted; does not dismiss them. */
    hideAdminNotices?: boolean;
    /** auto reads the active WordPress admin menu; a hex color overrides it. */
    primaryColor?: string;
    /** Same-origin admin.php page IDs owned by this Svelte application. */
    navigationPages?: string[];
    /** Delegate to your router; return its Promise to keep automatic loading active until completion. */
    onnavigate?: (page: string, url: URL) => void | Promise<void>;
  } = $props();
  const pageHeader = writable<PageHeader | undefined>();
  setContext(pageHeaderContext, pageHeader);
  setContext(nestedPageContext, false);
  const headerTitle = $derived($pageHeader?.heading ?? title);
  const uid = $props.id();
  let root = $state<HTMLDivElement>();
  let scrolled = $state(false);
  let breadcrumbMotion = $state(false);
  let initialPluginHome = $state<string>();
  const resolvedHomeHref = $derived(homeHref ?? navigationPages[0] ?? initialPluginHome ?? '/');
  let appTheme: ReturnType<typeof installAppRootTheme> | undefined;
  $effect(() => {
    void primaryColor;
    appTheme?.update();
  });
  $effect(() => {
    if (root && wordpress && hideAdminNotices) return hideWordPressNotices(root);
  });
  onMount(() => {
    if (!root) return;
    breadcrumbMotion = true;
    if (wordpress) {
      const page = new URL(location.href).searchParams.get('page');
      if (page) initialPluginHome = `admin.php?page=${encodeURIComponent(page)}`;
    }
    appTheme = installAppRootTheme(root, () =>
      primaryColor === 'auto' && !wordpress ? undefined : primaryColor,
    );
    const cleanupNavigation = installAppRootNavigation(() =>
      onnavigate ? { pages: navigationPages, navigate: onnavigate, root } : undefined,
    );
    const cleanup = wordpress ? integrateWordPress(root) : undefined;
    let toolbar: HTMLElement | null = null;
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => position());
    const position = () => {
      if (!root) return;
      const current = document.getElementById('wpadminbar');
      if (current !== toolbar) {
        if (toolbar) observer?.unobserve(toolbar);
        toolbar = current;
        if (toolbar) observer?.observe(toolbar);
      }
      const bottom = toolbar?.getBoundingClientRect().bottom ?? 0;
      const offset = Math.max(0, bottom);
      root.style.setProperty('--app-toolbar-offset', `${offset}px`);
      scrolled = root.getBoundingClientRect().top < offset - 1;
    };
    const mutations = new MutationObserver(position);
    mutations.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('load', position, true);
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive: true });
    return () => {
      appTheme?.destroy();
      appTheme = undefined;
      cleanupNavigation();
      cleanup?.();
      observer?.disconnect();
      mutations.disconnect();
      document.removeEventListener('load', position, true);
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
    };
  });
</script>

<div bind:this={root} {id} class="woopify-app-root">
  <header class="app-header" class:scrolled>
    <div class="identity">
      {#if backHref || onback}<div class="back">
          <Button
            variant="secondary"
            icon="chevron-left"
            href={backHref ? wordpressPageHref(backHref) : undefined}
            onclick={onback}
            accessibilityLabel={backLabel}
          />
        </div>{/if}
      <a class="brand" href={safeHref(wordpressPageHref(resolvedHomeHref))} aria-label={homeLabel}
        >{#if brand}{@render brand()}{:else if logo}<img src={logo} alt="" />{:else}<Icon
            type="apps"
          />{/if}</a
      >
      <span class="brand-separator" aria-hidden="true"
        ><BreadcrumbText text="/" separator animate={breadcrumbMotion} /></span
      >
      {#if $pageHeader?.breadcrumbActions}<nav
          class="page-breadcrumb-actions"
          aria-label="Page navigation"
        >
          {@render $pageHeader.breadcrumbActions()}
        </nav>{/if}
      <nav class="app-breadcrumbs" aria-label="Breadcrumbs">
        <ol>
          {#each breadcrumbs as crumb, index}<li>
              {#if index > 0}<span class="brand-separator" aria-hidden="true"
                  ><BreadcrumbText text="/" separator animate={breadcrumbMotion} /></span
                >{/if}
              <a href={safeHref(wordpressPageHref(crumb.href))}
                ><BreadcrumbText text={crumb.label} animate={breadcrumbMotion} /></a
              >
            </li>{/each}
          <li>
            {#if breadcrumbs.length}<span class="brand-separator" aria-hidden="true"
                ><BreadcrumbText text="/" separator animate={breadcrumbMotion} /></span
              >{/if}
            <span class="current-page" aria-current="page"
              ><BreadcrumbText text={headerTitle} animate={breadcrumbMotion} /></span
            >
          </li>
        </ol>
      </nav>
    </div>
    <div class="header-actions">
      {@render actions?.()}
      {@render $pageHeader?.secondaryActions?.()}
      {@render $pageHeader?.primaryAction?.()}
      {#if moreActions || menuItems.length}
        <div class="more">
          <Button
            icon="menu-horizontal"
            accessibilityLabel={moreActionsLabel}
            commandFor={`${uid}-more`}
            command="--toggle"
          />
        </div>
        <Menu id={`${uid}-more`} accessibilityLabel={moreActionsLabel} align="end">
          {#if moreActions}{@render moreActions()}{:else}
            {#each menuItems as item}<Button
                variant="tertiary"
                tone={item.tone ?? 'auto'}
                icon={item.icon}
                href={item.href ? wordpressPageHref(item.href) : undefined}
                disabled={item.disabled}
                onclick={item.onClick}>{item.label}</Button
              >{/each}
          {/if}
        </Menu>{/if}
    </div>
  </header>
  <div class="app-content">{@render children?.()}</div>
</div>

<style>
  .woopify-app-root {
    background: #fff;
    color: #101010;
    min-inline-size: 0;
    min-block-size: 100%;
    border-start-start-radius: 20px;
    border-start-end-radius: 20px;
    font-family: var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif);
  }
  .woopify-app-root :global(a[href]:not(.woopify-button, .woopify-clickable)) {
    text-decoration: none;
    text-underline-offset: 2px;
  }
  .woopify-app-root :global(a[href]:not(.woopify-button, .woopify-clickable):hover) {
    text-decoration: underline;
  }
  .app-header {
    position: sticky;
    top: var(--app-toolbar-offset, 0px);
    z-index: 100;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 52px;
    padding: 9px 16px;
    box-sizing: border-box;
    border-bottom: 1px solid transparent;
    border-radius: inherit;
    background: #fff;
  }
  .app-header.scrolled {
    border-bottom-color: rgba(0, 0, 0, 0.07);
  }
  .identity {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
  }
  .brand {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    color: inherit;
    text-decoration: none;
    border-radius: 5px;
  }
  .brand:focus-visible {
    outline: 2px solid var(--woopify-primary, #101010);
    outline-offset: 3px;
  }
  .brand-separator {
    color: #c3c3c3;
    flex: none;
    font-size: 13px;
    line-height: 20px;
  }
  .brand img {
    display: block;
    width: 20px;
    height: 20px;
    object-fit: contain;
    border-radius: 5px;
  }
  .page-breadcrumb-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .app-breadcrumbs {
    min-width: 0;
  }
  .app-breadcrumbs ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .app-breadcrumbs li {
    display: flex;
    gap: 8px;
    align-items: center;
    margin: 0;
    font-size: 13px;
    line-height: 20px;
  }
  .app-breadcrumbs a {
    color: #616161;
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  .app-breadcrumbs .current-page {
    color: #101010;
    font-weight: 600;
  }
  .woopify-app-root .app-breadcrumbs a:hover,
  .woopify-app-root .page-breadcrumb-actions :global(a:hover) {
    text-decoration: none;
  }
  .app-breadcrumbs a:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
    border-radius: 2px;
  }
  .header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    --app-action-border: #e3e3e3;
    --app-action-shadow:
      0 1px 2px rgba(0, 0, 0, 0.025), 0 4px 12px rgba(0, 0, 0, 0.035),
      0 8px 24px rgba(0, 0, 0, 0.025);
  }
  /* Action snippets can contain wrappers and nested ButtonGroups. Never style menu items. */
  .header-actions :global(.woopify-button:not([popover] *)) {
    min-block-size: 32px;
    padding-block: 6px;
  }
  .header-actions :global(.woopify-button:not([data-variant='primary']):not([popover] *)) {
    padding: 5px 12px;
    background: #fff;
    border: 1px solid var(--app-action-border, #e3e3e3);
    box-shadow: var(--app-action-shadow);
  }
  .header-actions :global(.woopify-button[data-icon-only='true']:not([popover] *)) {
    inline-size: 32px;
    min-inline-size: 32px;
    padding: 5px;
  }
  /* Joined actions own one outer edge; ButtonGroup supplies the inset dividers. */
  .header-actions :global([role='group'][data-gap='none']:not([popover] *)) {
    box-shadow:
      0 0 0 1px var(--app-action-border),
      var(--app-action-shadow);
  }
  .header-actions :global([role='group'][data-gap='none'] .woopify-button:not([popover] *)) {
    border: 0;
    padding-block: 6px;
    box-shadow: none;
  }
  .header-actions
    :global(
      .woopify-button:not([data-variant='primary']):not([popover] *):is(
          :disabled,
          [aria-disabled='true']
        )
    ) {
    color: #a6a6a6;
    background: #f7f7f7;
    box-shadow: none;
  }
  .header-actions
    :global(
      .woopify-button:not([data-variant='primary']):not([popover] *):hover:not(:disabled):not(
          [aria-disabled='true']
        ):not([aria-busy='true'])
    ),
  .back > :global(.woopify-button:hover:not(:disabled):not([aria-disabled='true'])) {
    background: #f7f7f7;
  }
  .header-actions
    :global(
      .woopify-button:not([data-variant='primary']):not([popover] *):active:not(:disabled):not(
          [aria-disabled='true']
        ):not([aria-busy='true'])
    ),
  .back > :global(.woopify-button:active:not(:disabled):not([aria-disabled='true'])) {
    background: #ebebeb;
  }
  .back > :global(.woopify-button),
  .more > :global(.woopify-button) {
    width: 32px;
    height: 32px;
    min-inline-size: 32px;
    padding: 6px;
    background: #fff;
    border: 1px solid var(--app-action-border, #e3e3e3);
    box-shadow: var(
      --app-action-shadow,
      0 1px 2px #00000006,
      0 4px 12px #00000009,
      0 8px 24px #00000006
    );
  }
  .app-content {
    padding: 0.5rem 1rem;
    min-width: 0;
  }
  @media (max-width: 600px) {
    .app-header {
      padding: 9px 16px;
    }
    .header-actions {
      margin-inline-start: auto;
    }
  }
</style>
