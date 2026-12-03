<script lang="ts">
  import { docsHref, installDocsRouter } from './docs/router';
  import { installWordPressSimulation } from './docs/wordpress-admin';
  import Page from './lib/components/layout/Page.svelte';
  import AppRoot from './lib/components/layout/AppRoot.svelte';
  import Button from './lib/components/actions/Button.svelte';
  import { onMount } from 'svelte';
  import catalog from './docs/catalog.json';
  import Playground from './docs/Playground.svelte';
  import ComponentExamples from './docs/ComponentExamples.svelte';
  import WordPressSidebar from './docs/WordPressSidebar.svelte';
  import WordPressToolbar from './docs/WordPressToolbar.svelte';
  import ReferenceContent from './docs/ReferenceContent.svelte';
  import GettingStarted from './docs/GettingStarted.svelte';
  import SaveBarDemo from './docs/SaveBarDemo.svelte';
  import AppRootDocs from './docs/AppRootDocs.svelte';
  import DataTableDemo from './docs/DataTableDemo.svelte';
  import MapPickerDemo from './docs/MapPickerDemo.svelte';
  import MapPickerIframeDemo from './docs/MapPickerIframeDemo.svelte';
  import CreditDebitFieldDemo from './docs/CreditDebitFieldDemo.svelte';
  import CollapsibleDemo from './docs/CollapsibleDemo.svelte';
  import StepperDemo from './docs/StepperDemo.svelte';
  import PinInputDemo from './docs/PinInputDemo.svelte';
  import LoadingDemo from './docs/LoadingDemo.svelte';
  import ToastDemo from './docs/ToastDemo.svelte';
  import { usage } from './docs/examples';
  import Icon from './lib/components/content/Icon.svelte';
  onMount(installWordPressSimulation);
  let wpCollapsed = $state(false);
  let showDataTableDocs = $state(false);
  $effect(() => {
    document.body.classList.toggle('folded', wpCollapsed);
  });
  let route = $state('getting-started'),
    search = $state(''),
    mobile = $state(false),
    menu = $state(false),
    copied = $state(false),
    code = $state(''),
    apiFilter = $state('');
  const current = $derived(catalog.find((x) => x.slug === route));
  const groups = $derived([...new Set(catalog.map((x) => x.category))]);
  const filteredProps = $derived(
    current?.props.filter((p) =>
      (p.name + ' ' + p.description).toLowerCase().includes(apiFilter),
    ) ?? [],
  );
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
  onMount(() =>
    installDocsRouter((next) => {
      route = next;
      menu = false;
      mobile = false;
      apiFilter = '';
    }),
  );

  $effect(() => {
    if (current) {
      code = usage(current.name);
    }
    if (typeof document !== 'undefined')
      document.title = `${current?.name ?? (route === 'app-root' ? 'AppRoot' : route === 'data-table' ? 'DataTable' : route === 'overview' ? 'Overview' : route === 'getting-started' ? 'Getting started' : route === 'map-picker-iframe' ? 'MapPickerIframe' : route === 'map-picker' ? 'MapPicker' : route === 'credit-debit-field' ? 'Credit / Debit Field' : route === 'collapsible' ? 'Collapsible' : route === 'stepper' ? 'Stepper' : route === 'pin-input' ? 'PinInput' : route === 'loading' ? 'Loading' : route === 'save-bar' ? 'Save bar' : route === 'toast' ? 'Toast' : 'Compatibility')} · Woopify`;
  });
</script>

<svelte:head><meta name="theme-color" content="#ffffff" /></svelte:head>
<a
  class="skip"
  href="#main-content"
  onclick={(e) => {
    e.preventDefault();
    document.getElementById('main-content')?.focus();
  }}>Skip to content</a
>
<button
  class="mobile-browse"
  type="button"
  onclick={() => (menu = !menu)}
  aria-expanded={menu}
  aria-controls="sidebar">{menu ? 'Close navigation' : 'Browse components'}</button
>
<div class="shell" class:wordpress-shell={true} class:wp-folded={wpCollapsed}>
  <aside id="sidebar" class:menu-open={menu}>
    <WordPressSidebar {route} bind:collapsed={wpCollapsed} />
  </aside>
  <div class="admin-content-root" data-wordpress-admin="true">
    <main id="wpcontent">
      <WordPressToolbar onmenu={() => (menu = !menu)} />
      <div id="wpbody">
        <div id="wpbody-content">
          <AppRoot
            homeHref={docsHref('getting-started')}
            title={current?.name ??
              (route === 'app-root'
                ? 'AppRoot'
                : route === 'overview'
                  ? 'Dashboard'
                  : route === 'save-bar'
                    ? 'Save bar'
                    : route === 'map-picker-iframe'
                      ? 'MapPickerIframe'
                      : route === 'map-picker'
                        ? 'MapPicker'
                        : route === 'credit-debit-field'
                          ? 'Credit / Debit Field'
                          : route === 'collapsible'
                            ? 'Collapsible'
                            : route === 'stepper'
                              ? 'Stepper'
                              : route === 'pin-input'
                                ? 'PinInput'
                                : route === 'loading'
                                  ? 'Loading'
                                  : route === 'toast'
                                    ? 'Toast'
                                    : route === 'getting-started'
                                      ? 'Getting started'
                                      : 'Compatibility')}
            breadcrumbs={current
              ? [{ label: current.category, href: docsHref('getting-started') }]
              : []}
          >
            {#snippet moreActions()}
              <Button
                onclick={() =>
                  copy(
                    current
                      ? `# ${current.name}\n\n${current.description}\n\n` +
                          '```svelte\n' +
                          code +
                          '\n```'
                      : 'Woopify documentation',
                  )}>{copied ? 'Copied' : 'Copy MD'}</Button
              >
              <Button href={docsHref('getting-started')}>Setup and compatibility</Button>
            {/snippet}
            <Page
              inlineSize="large"
              heading={current?.name ??
                (route === 'app-root'
                  ? 'AppRoot'
                  : route === 'data-table'
                    ? 'DataTable'
                    : route === 'overview'
                      ? 'Dashboard'
                      : route === 'save-bar'
                        ? 'Save bar'
                        : route === 'map-picker-iframe'
                          ? 'MapPickerIframe'
                          : route === 'map-picker'
                            ? 'MapPicker'
                            : route === 'credit-debit-field'
                              ? 'Credit / Debit Field'
                              : route === 'collapsible'
                                ? 'Collapsible'
                                : route === 'stepper'
                                  ? 'Stepper'
                                  : route === 'pin-input'
                                    ? 'PinInput'
                                    : route === 'loading'
                                      ? 'Loading'
                                      : route === 'toast'
                                        ? 'Toast'
                                        : route === 'getting-started'
                                          ? 'Getting started'
                                          : 'Compatibility')}
            >
              {#snippet secondaryActions()}
                {#if route === 'data-table'}<Button
                    variant="secondary"
                    onclick={() => (showDataTableDocs = !showDataTableDocs)}
                    >{showDataTableDocs ? 'Hide Docs' : 'Show Docs'}</Button
                  >{/if}
                {#if current}<Button variant="secondary" href={current.source} target="_blank"
                    >Shopify reference <Icon type="external" size="small" /></Button
                  >{/if}
              {/snippet}

              {#if current}
                <h1 id="main-content" class="screen-reader-text" tabindex="-1">{current.name}</h1>
                <ReferenceContent name={current.name} section="intro" />
                <div class="playground-view relative" id="docs-playground" tabindex="-1">
                  {#key current.name}<Playground
                      name={current.name}
                      compact={mobile}
                      oncode={(value) => (code = value)}
                    />{/key}
                </div>
                <section class="api-section" id="docs-properties" tabindex="-1">
                  <ReferenceContent name={current.name} section="properties" />
                </section>
                {#key current.name}<ComponentExamples name={current.name} />{/key}
                <ReferenceContent name={current.name} section="guidance" />
                <footer class="page-footer">
                  <span>Woopify · Independent Svelte implementation</span><a
                    href={docsHref('getting-started')}>Setup and compatibility ↗</a
                  >
                </footer>
              {:else if route === 'app-root'}
                <AppRootDocs />
              {:else if route === 'data-table'}
                <DataTableDemo showDocs={showDataTableDocs} />
              {:else if route === 'map-picker-iframe'}
                <MapPickerIframeDemo />
              {:else if route === 'map-picker'}
                <MapPickerDemo />
              {:else if route === 'credit-debit-field'}
                <CreditDebitFieldDemo />
              {:else if route === 'collapsible'}
                <CollapsibleDemo />
              {:else if route === 'stepper'}
                <StepperDemo />
              {:else if route === 'pin-input'}
                <PinInputDemo />
              {:else if route === 'loading'}
                <LoadingDemo />
              {:else if route === 'toast'}
                <ToastDemo />
              {:else if route === 'save-bar'}
                <SaveBarDemo />
              {:else if route === 'getting-started'}
                <GettingStarted />
              {:else}
                <GettingStarted />
              {/if}
            </Page>
          </AppRoot>
        </div>
      </div>
    </main>
  </div>
</div>

<style>
  .mobile-browse {
    display: none;
  }
  @media (max-width: 600px) {
    .mobile-browse {
      display: block;
      position: sticky;
      top: 0;
      z-index: 30;
      width: 100%;
      height: 44px;
      background: white;
      border: 0;
      border-bottom: 1px solid #dedede;
      text-align: left;
      padding-inline: 20px;
    }
  }

  @reference 'tailwindcss';
  :global(body) {
    margin: 0;
    background: #fff;
    color: #303030;
    font-family:
      Inter,
      -apple-system,
      BlinkMacSystemFont,
      'Segoe UI',
      sans-serif;
    font-size: 14px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  :global(html) {
    scroll-padding-top: 84px;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  button {
    font-family: inherit;
  }
  button {
    cursor: pointer;
  }
  button:focus-visible,
  a:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 3px;
  }
  button {
    font-size: 13px;
  }
  .shell {
    display: grid;
    grid-template-columns: 270px minmax(0, 1fr);
    width: 100%;
    margin: 0;
  }
  .shell > aside:first-child {
    background: #f6f6f7;
    border-right: 1px solid #d8dadd;
  }

  .shell > aside:first-child {
    border-right: 1px solid #ebebeb;
    position: sticky;
    top: 0;
    height: 100dvh;
    overflow: auto;
    scrollbar-width: thin;
  }

  .shell.wordpress-shell {
    grid-template-columns: 160px minmax(0, 1fr);
    padding-top: 32px;
  }
  .shell.wordpress-shell.wp-folded {
    grid-template-columns: 36px minmax(0, 1fr);
  }
  .shell.wordpress-shell > aside:first-child {
    background: #1d2327;
    border: 0;
    top: 32px;
    height: calc(100dvh - 32px);
    overflow-y: auto;
    overflow-x: hidden;
  }
  @media (max-width: 782px) {
    .shell.wordpress-shell {
      padding-top: 46px;
    }
    .shell.wordpress-shell > aside:first-child {
      top: 46px;
      height: calc(100dvh - 46px);
    }
  }
  @media (max-width: 600px) {
    .shell.wordpress-shell {
      display: block;
    }
    .shell.wordpress-shell > aside.menu-open {
      display: block;
      position: fixed;
      left: 0;
      width: 160px;
      z-index: 9999;
      overflow-y: auto;
    }
  }
  .shell.wordpress-shell.wp-folded > aside:first-child {
    overflow: visible;
  }
  .admin-content-root {
    min-width: 0;
  }
  #wpbody {
    min-width: 0;
  }
  #wpbody-content {
    display: flow-root;
    min-width: 0;
  }
  /* The docs grid already reserves its sidebar; do not reserve WordPress's a second time. */
  .admin-content-root[data-wordpress-admin='true'] #wpcontent {
    margin-left: 0;
  }
  main {
    padding: 32px 28px 24px;
    min-width: 0;
  }
  h1 {
    font-size: 34px;
    line-height: 1.15;
    letter-spacing: -1.2px;
    margin: 0;
    font-weight: 650;
  }
  .api-section {
    margin-top: 36px;
  }
  .page-footer {
    border-top: 1px solid #ebebeb;
    margin-top: 42px;
    padding-top: 18px;
    font-size: 9px;
    color: #8a8a8a;
    display: flex;
    gap: 12px;
    justify-content: space-between;
  }

  .skip {
    position: fixed;
    left: 16px;
    top: -60px;
    z-index: 99;
    background: #fff;
    padding: 12px;
    border: 2px solid #005bd3;
  }
  .skip:focus {
    top: 10px;
  }
  @media (min-width: 1450px) {
    main {
      padding-inline: 32px;
    }
    .shell {
      grid-template-columns: 270px minmax(0, 1fr);
    }
  }
  @media (max-width: 1150px) {
    .shell {
      grid-template-columns: 220px minmax(0, 1fr);
    }

    main {
      padding: 32px;
    }
  }
  @media (max-width: 800px) {
    .shell {
      grid-template-columns: 190px minmax(0, 1fr);
    }
    .shell > aside:first-child {
      top: 0;
      height: 100dvh;
    }

    main {
      padding: 28px 24px;
    }
  }
  @media (max-width: 600px) {
    .shell {
      display: block;
    }
    .shell > aside:first-child {
      display: none;
    }
    .shell > aside.menu-open {
      display: block;
      position: fixed;
      inset: 44px 0 0 0;
      height: 100dvh;
      background: white;
      z-index: 25;
      border: 0;
    }

    main {
      padding: 28px 20px;
    }
    h1 {
      font-size: 30px;
    }
    .page-footer {
      flex-direction: column;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      scroll-behavior: auto !important;
      transition: none !important;
    }
  }
</style>
