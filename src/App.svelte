<script lang="ts">
  import { installWordPressSimulation } from './docs/wordpress-admin';
  import Grid from './lib/components/layout/Grid.svelte';
  import Page from './lib/components/layout/Page.svelte';
  import AppRoot from './lib/components/layout/AppRoot.svelte';
  import Button from './lib/components/actions/Button.svelte';
  import Banner from './lib/components/feedback/Banner.svelte';
  import Badge from './lib/components/feedback/Badge.svelte';
  import { onMount } from 'svelte';
  import catalog from './docs/catalog.json';
  import Playground from './docs/Playground.svelte';
  import ComponentCatalogCard from './docs/ComponentCatalogCard.svelte';
  import ComponentExamples from './docs/ComponentExamples.svelte';
  import WordPressSidebar from './docs/WordPressSidebar.svelte';
  import WordPressToolbar from './docs/WordPressToolbar.svelte';
  import ReferenceContent from './docs/ReferenceContent.svelte';
  import OverviewDemo from './docs/OverviewDemo.svelte';
  import CodePanel from './docs/CodePanel.svelte';
  import SaveBarDemo from './docs/SaveBarDemo.svelte';
  import AppRootDocs from './docs/AppRootDocs.svelte';
  import DataTableDemo from './docs/DataTableDemo.svelte';
  import ToastDemo from './docs/ToastDemo.svelte';
  import { usage } from './docs/examples';
  import Icon from './lib/components/content/Icon.svelte';
  onMount(installWordPressSimulation);
  let wpCollapsed = $state(false);
  let showDataTableDocs = $state(false);
  $effect(() => {
    document.body.classList.toggle('folded', wpCollapsed);
  });
  let route = $state('overview'),
    search = $state(''),
    mobile = $state(false),
    menu = $state(false),
    copied = $state(false),
    code = $state(''),
    apiFilter = $state('');
  const current = $derived(catalog.find((x) => x.slug === route));
  const groups = $derived([...new Set(catalog.map((x) => x.category))]);
  const visible = $derived(
    catalog.filter((c) =>
      (c.name + ' ' + c.description + ' ' + c.category)
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );
  const filteredProps = $derived(
    current?.props.filter((p) =>
      (p.name + ' ' + p.description).toLowerCase().includes(apiFilter),
    ) ?? [],
  );
  function readRoute() {
    route = location.hash.slice(1) || 'overview';
    menu = false;
    mobile = false;
    apiFilter = '';
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
  onMount(() => {
    readRoute();
    window.addEventListener('hashchange', readRoute);
    return () => window.removeEventListener('hashchange', readRoute);
  });
  $effect(() => {
    if (current) {
      code = usage(current.name);
    }
    if (typeof document !== 'undefined')
      document.title = `${current?.name ?? (route === 'app-root' ? 'AppRoot' : route === 'data-table' ? 'DataTable' : route === 'overview' ? 'Overview' : route === 'getting-started' ? 'Getting started' : route === 'save-bar' ? 'Save bar' : route === 'toast' ? 'Toast' : 'Compatibility')} · Woopify`;
  });

  // oxlint-disable-next-line no-useless-escape -- Escape the closing script tag inside Svelte source.
  const quickstart = `<script lang="ts">\n  import { Page, Section, TextField, Button } from '@yan-ad/woopify';\n  let title = $state('Everyday tote');\n<\/script>\n\n<Page heading="Add product">\n  {#snippet primaryAction()}\n    <Button variant="primary" onclick={() => console.log(title)}>Save product</Button>\n  {/snippet}\n  <Section heading="Product details">\n    <TextField label="Product title" bind:value={title} />\n  </Section>\n</Page>`;
  const limitations = [
    [
      'API compatibility',
      'The current component-parity scope is complete for this milestone: 50 reference components plus Woopify Combobox, AppRoot, and app utilities. APIs use Svelte props, bindings, and snippets rather than web-component attributes. Scope completion is not an all-state pixel-equivalence score.',
    ],
    [
      'Styling isolation',
      'Tailwind utilities compile into Svelte-scoped component CSS. There is no global reset, class merging, style prop, or arbitrary DOM attribute passthrough. This is scoped CSS, not a Shadow DOM security boundary: host global CSS can still target underlying HTML.',
    ],
    [
      'App Bridge',
      'AppRoot, SaveBar, and useToast provide local app-shell and feedback workflows without Shopify App Bridge. Shopify authentication, resource services, and host-only APIs are outside the component-parity scope.',
    ],
    [
      'Currency and dates',
      'MoneyField uses a numeric-string value and a localized currency marker, without localized grouping or decimal parsing. DateField uses a custom DatePicker popover with editable ISO dates and human-readable display.',
    ],
    [
      'Responsive expressions',
      'Layouts support CSS track strings and one container width comparison with a fallback. Multiple branches and named container expressions are not yet supported.',
    ],
    [
      'Icons',
      'Built-in icon defaults use Lucide under ISC, with compatibility aliases for existing names. Icon props accept any SVG-based Svelte component, and graphic snippets can use custom SVGs. No Shopify Polaris icon assets are bundled.',
    ],
    [
      'Migration',
      'Use PascalCase Svelte imports instead of s-* tags, snippet props instead of named slots, and onclick/onchange callbacks. bind:value and bind:checked are supported for native Svelte state.',
    ],
    [
      'Verification',
      'Automated checks cover types, SSR, forms, commands, overlays, basic accessibility, packaging, and all reference routes. Pixel-perfect visual parity and complete screen-reader/browser-matrix certification have not been established.',
    ],
  ];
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
            title={current?.name ??
              (route === 'app-root'
                ? 'AppRoot'
                : route === 'overview'
                  ? 'Dashboard'
                  : route === 'save-bar'
                    ? 'Save bar'
                    : route === 'toast'
                      ? 'Toast'
                      : route === 'getting-started'
                        ? 'Getting started'
                        : 'Compatibility')}
            breadcrumbs={current ? [{ label: current.category, href: '#overview' }] : []}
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
              <Button href="#compatibility">Compatibility</Button>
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
                  <span>Woopify · Independent Svelte implementation</span><a href="#compatibility"
                    >Compatibility and limitations ↗</a
                  >
                </footer>
              {:else if route === 'app-root'}
                <AppRootDocs />
              {:else if route === 'data-table'}
                <DataTableDemo showDocs={showDataTableDocs} />
              {:else if route === 'toast'}
                <ToastDemo />
              {:else if route === 'save-bar'}
                <SaveBarDemo />
              {:else if route === 'getting-started'}
                <h1 id="main-content" tabindex="-1">
                  A familiar system.<br />A native Svelte API.
                </h1>
                <p class="lead">
                  Build Shopify-style interfaces with Svelte 5 components. No React runtime, no CDN
                  dependency, no style overrides.
                </p>
                <section class="prose">
                  <h2>Run this workspace</h2>
                  <CodePanel code={'npm install\nnpm run dev'} language="bash" />
                  <p>
                    The documentation is a Vite application. The component source is in <code
                      >src/lib</code
                    >
                    and the public entry point is <code>src/lib/index.ts</code>.
                  </p>
                  <h2>Build the library</h2>
                  <CodePanel code={'npm run package\nnpm pack'} language="bash" />
                  <p>
                    This package is not published to npm. Install the generated tarball in your
                    Svelte project, or link this workspace. The package command compiles Tailwind
                    out of the scoped styles before creating a consumer-ready Svelte package.
                  </p>
                  <h2>Compose your first page</h2>
                  <CodePanel code={quickstart} />
                  <h2>Styling is part of the contract</h2>
                  <p>
                    Components accept explicit semantic props such as <code>variant</code>,
                    <code>tone</code>, and <code>padding</code>. They do not accept
                    <code>class</code>,
                    <code>style</code>, or arbitrary HTML attribute forwarding. Tailwind is a
                    build-time implementation detail, not a consumer requirement.
                  </p>
                  <h2>SvelteKit and SSR</h2>
                  <p>
                    Import the same components in SvelteKit. Basic layout styles render on the
                    server; browser features, native dialogs, file inputs, and responsive container
                    expressions initialize on the client.
                  </p>
                  <h2>Bring your own application logic</h2>
                  <p>
                    Components do not call Shopify APIs or store merchant data. Supply your own
                    event callbacks and keep App Bridge for authenticated admin integrations.
                  </p>
                  <a class="text-link" href="#button">Explore the Button component ↗</a>
                </section>
              {:else if route === 'compatibility'}
                <h1 id="main-content" tabindex="-1">Coverage, without the guesswork.</h1>
                <p class="lead">
                  The current component-parity scope is complete for this milestone. These notes
                  describe the Svelte and WordPress integration boundaries and verification scope.
                </p>
                <Banner tone="info">
                  This is an independent implementation targeting the App Home v2.0 UI reference,
                  not an official Shopify package or a certified drop-in replacement.
                </Banner>
                <section class="prose">
                  {#each limitations as [title, body]}<h2>{title}</h2>
                    <p>{body}</p>{/each}
                  <h2>Child components</h2>
                  <p>
                    Choice, Option, OptionGroup, GridItem, ListItem, TableBody, TableCell,
                    TableHeader, TableHeaderCell, TableHeaderRow, TableRow, TableHead, and
                    TableFooter are exported for composing their parent components.
                  </p>
                  <h2>License and attribution</h2>
                  <p>
                    Original Woopify code is MIT licensed. Lucide icons use the ISC license; see <code
                      >THIRD_PARTY_NOTICES.md</code
                    >. Shopify and Polaris are trademarks of Shopify Inc. This project is not
                    affiliated with or endorsed by Shopify.
                  </p>
                </section>
              {:else}
                <div class="overview-heading">
                  <Badge tone="success">Built for Svelte 5</Badge>
                  <h1 id="main-content" tabindex="-1">Polaris, in your<br />Svelte vocabulary.</h1>
                  <p class="lead">
                    Familiar components. Native reactivity. A considered foundation for your next
                    Shopify app.
                  </p>
                  <div class="overview-actions">
                    <Button variant="primary" href="#getting-started"
                      >Start building <Icon type="arrow-right" size="small" /></Button
                    >
                    <Button variant="tertiary" href="#compatibility"
                      >View compatibility notes <Icon type="external" size="small" /></Button
                    >
                  </div>
                </div>
                <OverviewDemo />
                <div class="feature-strip">
                  <div>
                    <Icon type="apps" /><span
                      ><strong>50 core components</strong><small
                        >The complete App Home UI inventory</small
                      ></span
                    >
                  </div>
                  <div>
                    <Icon type="lock" /><span
                      ><strong>Styles that stay put</strong><small
                        >Scoped CSS. No class overrides.</small
                      ></span
                    >
                  </div>
                  <div>
                    <Icon type="code" /><span
                      ><strong>Svelte all the way down</strong><small
                        >Runes, snippets, and bindable state</small
                      ></span
                    >
                  </div>
                </div>
                <div class="section-heading catalog-heading">
                  <h2>Explore the components</h2>
                  <span>{visible.length} components</span>
                </div>
                <Grid
                  accessibilityLabel="Explore components"
                  gridTemplateColumns="repeat(auto-fit, minmax(min(100%, 260px), 1fr))"
                  gap="base"
                  alignItems="stretch"
                >
                  {#each visible as c}<ComponentCatalogCard component={c} />{/each}
                </Grid>
                <footer class="page-footer">
                  <span>Built with Svelte 5 and Tailwind CSS</span><a href="#compatibility"
                    >Independent. Open source. Explicit about parity.</a
                  >
                </footer>
              {/if}
            </Page>
          </AppRoot>
        </div>
      </div>
    </main>
  </div>
</div>

<style>
  .copy-markdown {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 0;
    padding: 0;
    background: transparent;
    color: #4b689f;
    font-size: 12px;
  }
  .mobile-browse {
    display: none;
  }
  .reference-title {
    display: flex;
    align-items: center;
    gap: 28px;
    margin-bottom: 18px;
  }
  .reference-title h1 {
    margin: 0;
  }
  .reference-title a {
    font-size: 12px;
    color: #4767a7;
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
  .breadcrumb span {
    margin: 0 8px;
    color: #b5b5b5;
  }
  h1 {
    font-size: 34px;
    line-height: 1.15;
    letter-spacing: -1.2px;
    margin: 0;
    font-weight: 650;
  }
  .lead {
    font-size: 14px;
    line-height: 1.8;
    color: #616161;
    max-width: 580px;
    margin: 14px 0 24px;
  }
  .preview-section {
    border: 1px solid #dedede;
    border-radius: 10px;
    overflow: hidden;
  }
  .playground-title {
    font-size: 12px;
    font-weight: 500;
  }
  .preview-toolbar {
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e8e8e8;
    background: #fff;
    gap: 8px;
  }

  .preview-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .preview-actions button {
    border: 0;
    background: transparent;
    color: #616161;
    font-size: 10px;
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 3px;
  }
  .preview-actions button.pressed {
    background: #e8f3ed;
    color: #006b50;
  }
  .preview-actions > span {
    height: 14px;
    width: 1px;
    background: #e3e3e3;
  }

  @supports not (content-visibility: hidden) {
  }
  .preview-footer {
    display: flex;
    justify-content: space-between;
    padding: 9px 14px;
    background: #fff;
    border-top: 1px solid #e8e8e8;
    color: #8a8a8a;
    font-size: 9px;
  }
  .api-section {
    margin-top: 36px;
  }
  .section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 14px;
  }
  .section-heading h2 {
    font-size: 17px;
    letter-spacing: -0.35px;
    margin: 0;
    font-weight: 600;
  }
  pre {
    box-sizing: border-box;
    margin: 0;
    overflow: auto;
    background: #f8f9f8;
    border: 1px solid #e3e6e3;
    border-radius: 8px;
    padding: 22px;
    color: #3b5949;
    font:
      11px/1.85 ui-monospace,
      SFMono-Regular,
      Menlo,
      monospace;
    tab-size: 2;
  }

  .prose p code {
    background: #f3f3f3;
    border-radius: 3px;
    padding: 2px 4px;
    font-size: 0.95em;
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

  .overview-heading {
    padding-top: 3px;
  }
  .overview-heading h1 {
    font-size: 46px;
    letter-spacing: -1.9px;
    line-height: 1.12;
  }
  .overview-heading .lead {
    max-width: 440px;
    font-size: 14px;
  }
  .overview-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 34px;
  }

  .feature-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    padding: 27px 0;
    border-bottom: 1px solid #e8e8e8;
  }
  .feature-strip > div {
    display: flex;
    gap: 9px;
    align-items: flex-start;
  }
  .feature-strip strong {
    display: block;
    font-size: 10px;
    font-weight: 600;
  }
  .feature-strip small {
    display: block;
    font-size: 9px;
    color: #8a8a8a;
    line-height: 1.7;
    margin-top: 3px;
  }
  .catalog-heading {
    margin-top: 32px;
  }
  .catalog-heading > span {
    font-size: 10px;
    color: #8a8a8a;
  }
  .component-card:hover {
    border-color: #9ab3a1;
    background: #fbfdfb;
  }
  .card-icon {
    border: 1px solid #e3e8e3;
    background: #f7faf7;
    border-radius: 6px;
    padding: 6px;
    display: flex;
    color: #537260;
  }
  .component-card h3 {
    font-size: 12px;
    margin: 0;
    font-weight: 600;
  }
  .prose {
    max-width: 680px;
  }
  .prose h2 {
    font-size: 18px;
    letter-spacing: -0.3px;
    margin: 32px 0 12px;
  }
  .prose p {
    font-size: 13px;
    line-height: 1.9;
    color: #616161;
  }
  .prose pre {
    margin: 15px 0 20px;
  }
  .text-link {
    color: #006b50;
    font-size: 13px;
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

    .overview-heading h1 {
      font-size: 38px;
    }

    .feature-strip {
      grid-template-columns: 1fr;
      gap: 14px;
    }
    .feature-strip small {
      margin-top: 0;
    }
    main {
      padding: 28px 24px;
    }
    .preview-toolbar {
      padding: 8px;
    }
    .preview-actions {
      gap: 5px;
    }
    .preview-actions button {
      font-size: 9px;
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
    .overview-heading h1 {
      font-size: 39px;
    }
    .lead {
      font-size: 13px;
    }

    .preview-footer > span:last-child {
      display: none;
    }
    .page-footer {
      flex-direction: column;
    }
    .preview-actions > button:first-child,
    .preview-actions > span {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      scroll-behavior: auto !important;
      transition: none !important;
    }
  }
</style>
