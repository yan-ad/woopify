<script lang="ts">
  import { onMount } from 'svelte';
  import catalog from './docs/catalog.json';
  import ActionDemo from './docs/ActionDemo.svelte';
  import FormDemo from './docs/FormDemo.svelte';
  import LayoutDemo from './docs/LayoutDemo.svelte';
  import Playground from './docs/Playground.svelte';
  import { usage } from './docs/examples';
  import Icon from './lib/components/content/Icon.svelte';
  let route = $state('overview'),
    search = $state(''),
    tab = $state('playground'),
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
    tab = 'playground';
    mobile = false;
    apiFilter = '';
  }
  function go(slug: string) {
    location.hash = slug;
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
      document.title = `${current?.name ?? (route === 'overview' ? 'Overview' : route === 'getting-started' ? 'Getting started' : 'Compatibility')} · Volaris`;
  });

  // oxlint-disable-next-line no-useless-escape -- Escape the closing script tag inside Svelte source.
  const quickstart = `<script lang="ts">\n  import { Page, Section, TextField, Button } from '@volaris/svelte';\n  let title = $state('Everyday tote');\n<\/script>\n\n<Page heading="Add product">\n  {#snippet primaryAction()}\n    <Button variant="primary" onclick={() => console.log(title)}>Save product</Button>\n  {/snippet}\n  <Section heading="Product details">\n    <TextField label="Product title" bind:value={title} />\n  </Section>\n</Page>`;
  const limitations = [
    [
      'API compatibility',
      'All 50 top-level UI components have local implementations. Property and behavior parity is not complete; the API reference shows which upstream prop names appear in each implementation.',
    ],
    [
      'Styling isolation',
      'Tailwind utilities compile into Svelte-scoped component CSS. There is no global reset, class merging, style prop, or arbitrary DOM attribute passthrough. This is scoped CSS, not a Shadow DOM security boundary: host global CSS can still target underlying HTML.',
    ],
    [
      'App Bridge',
      'Authentication, resource pickers, Shopify admin navigation, save bars, title bars, and app windows require Shopify’s App Bridge runtime. This package does not simulate or replace authenticated Shopify services.',
    ],
    [
      'Currency and dates',
      'MoneyField uses a numeric-string value and a localized currency marker, without localized grouping or decimal parsing. DateField uses the browser’s native date UI; DatePicker provides a separate local calendar.',
    ],
    [
      'Responsive expressions',
      'Layouts support CSS track strings and one container width comparison with a fallback. Multiple branches and named container expressions are not yet supported.',
    ],
    [
      'Icons',
      '534 icon assets are bundled from @shopify/polaris-icons 9.3.1. Shopify’s current reference includes additional icons; unavailable names do not render a substitute.',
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
<header class="topbar">
  <a class="brand" href="#overview" aria-label="Volaris home"
    ><span class="brand-symbol" aria-hidden="true">v<span>✦</span></span>volaris<span
      class="version">0.1</span
    ></a
  >
  <nav aria-label="Primary">
    <a href="#overview" class:active={route !== 'compatibility'}>Components</a><a
      href="#compatibility"
      class:active={route === 'compatibility'}>Compatibility</a
    >
  </nav>
  <div class="header-end">
    <span class="svelte-badge">Svelte 5</span><a
      class="upstream"
      href="https://shopify.dev/docs/api/app-home/latest"
      target="_blank"
      rel="noreferrer">Shopify reference <span aria-hidden="true">↗</span></a
    ><button
      class="menu-toggle"
      type="button"
      onclick={() => (menu = !menu)}
      aria-expanded={menu}
      aria-controls="sidebar">{menu ? 'Close' : 'Browse'}</button
    >
  </div>
</header>
<div class="shell">
  <aside id="sidebar" class:menu-open={menu}>
    <div class="sidebar-inner">
      <search class="search"
        ><Icon type="search" /><input
          type="search"
          aria-label="Search components"
          placeholder="Find a component…"
          bind:value={search}
        /><kbd>/</kbd></search
      >
      <nav aria-label="Component reference">
        <div class="intro-nav">
          <a href="#overview" class:chosen={route === 'overview'}><Icon type="apps" />Overview</a><a
            href="#getting-started"
            class:chosen={route === 'getting-started'}><Icon type="code" />Getting started</a
          >
        </div>
        {#each groups as group}{@const items = visible.filter(
            (c) => c.category === group,
          )}{#if items.length}<div class="nav-group">
              <h2>{group}</h2>
              {#each items as c}<a
                  href={'#' + c.slug}
                  class:chosen={route === c.slug}
                  aria-current={route === c.slug ? 'page' : undefined}
                  >{c.name}{#if route === c.slug}<span class="nav-dot"></span>{/if}</a
                >{/each}
            </div>{/if}{/each}{#if !visible.length}<p class="no-results">
            No components found.<br />Try “button” or “forms”.
          </p>{/if}
      </nav>
      <div class="sidebar-note">
        <span class="green-dot"></span> Native Svelte. No React.<small
          >Independent implementation.<br />Inspired by Shopify Polaris.</small
        >
      </div>
    </div>
  </aside>
  <main>
    {#if current}
      <div class="breadcrumb">Components <span>/</span> {current.category}</div>
      <div class="title-row">
        <h1 id="main-content" tabindex="-1">{current.name}</h1>
        <span class="component-tag">Svelte component</span>
      </div>
      <p class="lead">{current.description}</p>
      <div class="component-meta">
        <code>import {'{ ' + current.name + ' }'} from '@volaris/svelte'</code><a
          href={current.source}
          target="_blank"
          rel="noreferrer">Polaris reference ↗</a
        >
      </div>
      <section class="preview-section" aria-label="Interactive example">
        <div class="preview-toolbar">
          <div class="tabs" role="group" aria-label="Example mode">
            {#each ['playground', 'code'] as t}<button
                type="button"
                class:selected={tab === t}
                aria-pressed={tab === t}
                onclick={() => (tab = t)}>{t === 'playground' ? 'Playground' : 'Code'}</button
              >{/each}
          </div>
          <div class="preview-actions">
            <button
              type="button"
              title="Toggle compact preview"
              aria-label="Toggle compact preview"
              aria-pressed={mobile}
              class:pressed={mobile}
              onclick={() => (mobile = !mobile)}><Icon type="mobile" size="small" /></button
            ><span></span><button type="button" onclick={() => copy(code)}
              ><Icon type={copied ? 'check' : 'clipboard'} size="small" />{copied
                ? 'Copied'
                : 'Copy code'}</button
            >
          </div>
        </div>
        <div class="example-views">
          <div
            class="playground-view"
            class:inactive={tab !== 'playground'}
            inert={tab !== 'playground'}
            aria-hidden={tab !== 'playground'}
          >
            {#key current.name}<Playground
                name={current.name}
                compact={mobile}
                oncode={(value) => (code = value)}
              />{/key}
          </div>
          {#if tab === 'code'}<pre class="code-panel"><code>{code}</code></pre>{/if}
        </div>
        <div class="preview-footer">
          <span><span class="green-dot"></span>Live Svelte component</span><span
            >Scoped styles · Typed props</span
          >
        </div>
      </section>
      <section class="usage-section">
        <div class="section-heading">
          <h2>Usage</h2>
          <button type="button" onclick={() => copy(code)}
            >{copied ? 'Copied' : 'Copy example'}</button
          >
        </div>
        <pre><code>{code}</code></pre>
        <p class="hint">
          Use <code>bind:value</code> for input state and <code>{'{#snippet …}'}</code> for named content.
          No extra stylesheet or Tailwind setup required.
        </p>
      </section>
      <section class="api-section">
        <div class="section-heading">
          <h2>API reference <span class="count">{current.props.length}</span></h2>
          <input
            type="search"
            aria-label="Filter properties"
            placeholder="Filter properties…"
            bind:value={apiFilter}
          />
        </div>
        <p class="api-note">
          Pinned upstream prop reference. “Implemented” indicates the prop name is exposed, not a
          guarantee of complete behavioral parity. See <a href="#compatibility"
            >compatibility notes</a
          >.
        </p>
        <div class="api-table-wrap">
          <table>
            <caption class="visually-hidden">{current.name} properties</caption><thead
              ><tr
                ><th scope="col">Property</th><th scope="col">Type and description</th><th
                  scope="col">Coverage</th
                ></tr
              ></thead
            ><tbody
              >{#each filteredProps as prop}<tr
                  ><th scope="row"
                    ><code>{prop.name}</code>{#if prop.defaultValue}<small
                        >Default: {prop.defaultValue}</small
                      >{/if}</th
                  ><td
                    ><code class="type">{prop.type}</code>
                    <p>{prop.description}</p></td
                  ><td
                    ><span class:implemented={prop.supported} class="coverage"
                      >{prop.supported ? 'Implemented' : 'Reference only'}</span
                    ></td
                  ></tr
                >{/each}</tbody
            >
          </table>
          {#if !filteredProps.length}<p class="empty-properties">
              {current.props.length
                ? 'No matching properties.'
                : 'See the typed component source for its supported properties.'}
            </p>{/if}
        </div>
      </section>
      <footer class="page-footer">
        <span>Volaris · Independent Svelte implementation</span><a href="#compatibility"
          >Compatibility and limitations ↗</a
        >
      </footer>
    {:else if route === 'getting-started'}
      <div class="breadcrumb">Documentation <span>/</span> Getting started</div>
      <h1 id="main-content" tabindex="-1">A familiar system.<br />A native Svelte API.</h1>
      <p class="lead">
        Build Shopify-style interfaces with Svelte 5 components. No React runtime, no CDN
        dependency, no style overrides.
      </p>
      <section class="prose">
        <h2>Run this workspace</h2>
        <pre><code>npm install{'\n'}npm run dev</code></pre>
        <p>
          The documentation is a Vite application. The component source is in <code>src/lib</code>
          and the public entry point is <code>src/lib/index.ts</code>.
        </p>
        <h2>Build the library</h2>
        <pre><code>npm run package{'\n'}npm pack</code></pre>
        <p>
          This package is not published to npm. Install the generated tarball in your Svelte
          project, or link this workspace. The package command compiles Tailwind out of the scoped
          styles before creating a consumer-ready Svelte package.
        </p>
        <h2>Compose your first page</h2>
        <pre><code>{quickstart}</code></pre>
        <h2>Styling is part of the contract</h2>
        <p>
          Components accept explicit semantic props such as <code>variant</code>, <code>tone</code>,
          and <code>padding</code>. They do not accept <code>class</code>, <code>style</code>, or
          arbitrary HTML attribute forwarding. Tailwind is a build-time implementation detail, not a
          consumer requirement.
        </p>
        <h2>SvelteKit and SSR</h2>
        <p>
          Import the same components in SvelteKit. Basic layout styles render on the server; browser
          features, native dialogs, file inputs, and responsive container expressions initialize on
          the client.
        </p>
        <h2>Bring your own application logic</h2>
        <p>
          Components do not call Shopify APIs or store merchant data. Supply your own event
          callbacks and keep App Bridge for authenticated admin integrations.
        </p>
        <a class="text-link" href="#button">Explore the Button component ↗</a>
      </section>
    {:else if route === 'compatibility'}
      <div class="breadcrumb">Documentation <span>/</span> Compatibility</div>
      <h1 id="main-content" tabindex="-1">Coverage, without the guesswork.</h1>
      <p class="lead">
        A complete component inventory is not the same as complete parity. Here is what this
        implementation does—and where it differs.
      </p>
      <div class="compatibility-banner">
        <Icon type="info" />This is an independent implementation targeting the App Home v2.0 UI
        reference, not an official Shopify package or a certified drop-in replacement.
      </div>
      <section class="prose">
        {#each limitations as [title, body]}<h2>{title}</h2>
          <p>{body}</p>{/each}
        <h2>Child components</h2>
        <p>
          Choice, Option, OptionGroup, GridItem, ListItem, TableBody, TableCell, TableHeader,
          TableHeaderCell, TableHeaderRow, TableRow, TableHead, and TableFooter are exported for
          composing their parent components.
        </p>
        <h2>License and attribution</h2>
        <p>
          Original Volaris code is MIT licensed. Polaris icon assets retain the Shopify Design
          System License; see <code>THIRD_PARTY_NOTICES.md</code>. Shopify and Polaris are
          trademarks of Shopify Inc. This project is not affiliated with or endorsed by Shopify.
        </p>
      </section>
    {:else}
      <div class="breadcrumb">Documentation <span>/</span> Overview</div>
      <div class="overview-heading">
        <span class="framework-pill"><span class="green-dot"></span>Built for Svelte 5</span>
        <h1 id="main-content" tabindex="-1">Polaris, in your<br />Svelte vocabulary.</h1>
        <p class="lead">
          Familiar components. Native reactivity. A considered foundation for your next Shopify app.
        </p>
        <div class="overview-actions">
          <button class="primary" type="button" onclick={() => go('getting-started')}
            >Start building <Icon type="arrow-right" size="small" /></button
          ><a href="#compatibility">View compatibility notes ↗</a>
        </div>
      </div>
      <div class="overview-preview">
        <div class="mini-bar">
          <span class="mini-dots"><i></i><i></i><i></i></span><span>your-app.svelte</span><span
            class="mini-status">Native Svelte</span
          >
        </div>
        <div class="mini-app">
          <div class="mini-header">
            <div>
              <h2>Summer collection</h2>
              <p>A few good things for brighter days.</p>
            </div>
            <ActionDemo name="ButtonGroup" />
          </div>
          <div class="mini-grid">
            <div class="mini-card"><LayoutDemo name="Section" /></div>
            <div class="mini-card"><FormDemo name="TextField" /></div>
          </div>
        </div>
      </div>
      <div class="feature-strip">
        <div>
          <Icon type="apps" /><span
            ><strong>50 core components</strong><small>The complete App Home UI inventory</small
            ></span
          >
        </div>
        <div>
          <Icon type="lock" /><span
            ><strong>Styles that stay put</strong><small>Scoped CSS. No class overrides.</small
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
      <div class="component-grid">
        {#each visible as c}<a class="component-card" href={'#' + c.slug}
            ><div class="card-top">
              <span class="card-icon"
                ><Icon
                  type={c.family === 'forms'
                    ? 'forms'
                    : c.family === 'actions'
                      ? 'cursor'
                      : c.family === 'feedback'
                        ? 'check-circle'
                        : c.family === 'overlays'
                          ? 'overlay'
                          : c.family === 'layout'
                            ? 'layout-blocks'
                            : 'text'}
                /></span
              ><span class="card-arrow">↗</span>
            </div>
            <h3>{c.name}</h3>
            <p>{c.description}</p></a
          >{/each}
      </div>
      <footer class="page-footer">
        <span>Built with Svelte 5 and Tailwind CSS</span><a href="#compatibility"
          >Independent. Open source. Explicit about parity.</a
        >
      </footer>
    {/if}
  </main>
  <aside class="toc">
    <span>On this page</span>{#if current}<a
        href={'#' + route}
        onclick={(e) => {
          e.preventDefault();
          document.querySelector('.preview-section')?.scrollIntoView();
        }}>Interactive example</a
      ><a
        href={'#' + route}
        onclick={(e) => {
          e.preventDefault();
          document.querySelector('.usage-section')?.scrollIntoView();
        }}>Usage</a
      ><a
        href={'#' + route}
        onclick={(e) => {
          e.preventDefault();
          document.querySelector('.api-section')?.scrollIntoView();
        }}>API reference</a
      >{:else}<a href="#getting-started">Getting started</a><a href="#button">Components</a><a
        href="#compatibility">Compatibility</a
      >{/if}
    <div class="toc-note">
      <Icon type="code" /><strong>Less translation.<br />More building.</strong>
      <p>The design system you know, with the framework you love.</p>
      <a href="#getting-started">Get started ↗</a>
    </div>
  </aside>
</div>

<style>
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
  button,
  input {
    font-family: inherit;
  }
  button {
    cursor: pointer;
  }
  button:focus-visible,
  a:focus-visible,
  input:focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 3px;
  }
  button {
    font-size: 13px;
  }
  .topbar {
    height: 68px;
    display: flex;
    align-items: center;
    gap: 76px;
    padding: 0 32px;
    border-bottom: 1px solid #e8e8e8;
    position: sticky;
    top: 0;
    background: #fff;
    z-index: 30;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: -1px;
  }
  .brand-symbol {
    font-family: Georgia, serif;
    font-style: italic;
    font-size: 38px;
    line-height: 1;
    position: relative;
    color: #006b50;
    display: block;
    width: 32px;
  }
  .brand-symbol span {
    font-style: normal;
    font-size: 17px;
    position: absolute;
    right: 0;
    top: 0;
  }
  .version {
    letter-spacing: 0;
    font-size: 10px;
    font-weight: 500;
    color: #616161;
    background: #f2f2f2;
    border: 1px solid #e3e3e3;
    border-radius: 5px;
    padding: 1px 5px;
    margin-left: 4px;
  }
  .topbar nav {
    display: flex;
    align-items: stretch;
    height: 100%;
    gap: 28px;
  }
  .topbar nav a {
    display: flex;
    align-items: center;
    color: #616161;
    font-size: 13px;
    position: relative;
  }
  .topbar nav a.active {
    color: #303030;
    font-weight: 600;
  }
  .topbar nav a.active:after {
    content: '';
    height: 2px;
    background: #007f5f;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
  }
  .header-end {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 25px;
  }
  .upstream {
    font-size: 12px;
    color: #616161;
  }
  .upstream span {
    padding-left: 5px;
  }
  .svelte-badge {
    font-size: 11px;
    background: #fff4ee;
    color: #a53a15;
    border: 1px solid #f5dece;
    border-radius: 5px;
    padding: 3px 8px;
  }
  .menu-toggle {
    display: none;
  }
  .shell {
    display: grid;
    grid-template-columns: 240px minmax(0, 1fr) 194px;
    max-width: 1600px;
    margin: auto;
  }
  .shell > aside:first-child {
    border-right: 1px solid #ebebeb;
    position: sticky;
    top: 68px;
    height: calc(100dvh - 68px);
    overflow: auto;
    scrollbar-width: thin;
  }
  .sidebar-inner {
    padding: 25px 18px 24px 22px;
  }
  .search {
    border: 1px solid #dedede;
    background: #fafafa;
    border-radius: 7px;
    display: flex;
    align-items: center;
    padding: 7px 8px;
    gap: 6px;
  }
  .search input {
    width: 100%;
    min-width: 0;
    border: none;
    background: none;
    font-size: 12px;
    outline-offset: 6px;
  }
  .search kbd {
    font:
      11px ui-monospace,
      monospace;
    color: #8a8a8a;
    border: 1px solid #dedede;
    border-radius: 3px;
    padding: 0 4px;
  }
  .intro-nav {
    padding: 20px 0 12px;
  }
  .intro-nav a {
    display: flex !important;
    align-items: center;
    gap: 9px;
  }
  .nav-group {
    margin: 20px 0 0;
  }
  .nav-group h2 {
    font-size: 11px;
    font-weight: 600;
    color: #7b7b7b;
    margin: 0 0 6px 10px;
  }
  .sidebar-inner nav a {
    display: block;
    font-size: 12px;
    padding: 5px 10px;
    margin: 1px 0;
    border-radius: 6px;
    color: #616161;
    position: relative;
  }
  .sidebar-inner nav a:hover {
    background: #f6f6f6;
    color: #303030;
  }
  .sidebar-inner nav a.chosen {
    background: #edf5ef;
    color: #006b50;
    font-weight: 600;
  }
  .nav-dot {
    position: absolute;
    right: 11px;
    top: 14px;
    width: 5px;
    height: 5px;
    background: #008060;
    border-radius: 50%;
  }
  .sidebar-note {
    font-size: 11px;
    margin: 30px 10px 0;
    padding-top: 18px;
    border-top: 1px solid #ebebeb;
    color: #616161;
  }
  .sidebar-note small {
    display: block;
    font-size: 10px;
    line-height: 1.8;
    color: #8a8a8a;
    margin-top: 6px;
  }
  .green-dot {
    display: inline-block;
    vertical-align: middle;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #248560;
    margin-right: 6px;
  }
  .no-results {
    font-size: 12px;
    line-height: 1.8;
    padding: 12px;
    color: #616161;
  }
  main {
    padding: 38px 46px 24px;
    min-width: 0;
    max-width: 1050px;
  }
  .breadcrumb {
    color: #7b7b7b;
    font-size: 11px;
    margin-bottom: 25px;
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
  .title-row {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  .component-tag {
    border: 1px solid #dfe5e0;
    color: #537260;
    background: #f7faf8;
    padding: 3px 7px;
    border-radius: 5px;
    font-size: 10px;
    white-space: nowrap;
  }
  .lead {
    font-size: 14px;
    line-height: 1.8;
    color: #616161;
    max-width: 580px;
    margin: 14px 0 24px;
  }
  .component-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin: 0 0 28px;
  }
  .component-meta code {
    font:
      10px/1.7 ui-monospace,
      SFMono-Regular,
      monospace;
    color: #666;
    overflow-wrap: anywhere;
  }
  .component-meta a {
    font-size: 10px;
    color: #616161;
    white-space: nowrap;
  }
  .preview-section {
    border: 1px solid #dedede;
    border-radius: 10px;
    overflow: hidden;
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
  .tabs {
    display: flex;
    background: #f1f1f1;
    border-radius: 6px;
    padding: 3px;
    gap: 2px;
  }
  .tabs button {
    border: 0;
    background: none;
    color: #616161;
    font-size: 11px;
    padding: 4px 11px;
    border-radius: 4px;
  }
  .tabs button.selected {
    background: #fff;
    color: #303030;
    box-shadow: 0 1px 3px #00000015;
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
  .example-views {
    position: relative;
  }
  .playground-view.inactive {
    content-visibility: hidden;
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  @supports not (content-visibility: hidden) {
    .playground-view.inactive {
      display: none;
    }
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
  .preview-footer .green-dot {
    width: 4px;
    height: 4px;
  }
  .usage-section,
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
  .section-heading button {
    border: 0;
    background: none;
    color: #616161;
    font-size: 10px;
  }
  .section-heading input {
    border: 1px solid #dedede;
    padding: 6px 9px;
    border-radius: 6px;
    font-size: 10px;
    width: 145px;
    min-width: 0;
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
  pre.code-panel {
    border: 0;
    border-radius: 0;
    min-height: 220px;
  }
  .hint {
    font-size: 10px;
    color: #7b7b7b;
    line-height: 1.8;
    margin-top: 10px;
  }
  .hint code,
  .prose p code {
    background: #f3f3f3;
    border-radius: 3px;
    padding: 2px 4px;
    font-size: 0.95em;
  }
  .count {
    font-size: 10px;
    vertical-align: middle;
    font-weight: 500;
    background: #f1f1f1;
    border-radius: 4px;
    padding: 2px 5px;
    margin-left: 4px;
    color: #616161;
  }
  .api-note {
    font-size: 11px;
    color: #616161;
    line-height: 1.8;
    max-width: 650px;
  }
  .api-note a {
    color: #006b50;
  }
  .api-table-wrap {
    overflow: auto;
    border: 1px solid #e3e3e3;
    border-radius: 8px;
  }
  table {
    border-collapse: collapse;
    text-align: left;
    width: 100%;
    font-size: 11px;
  }
  thead {
    background: #f8f8f8;
    color: #616161;
  }
  th,
  td {
    padding: 13px 14px;
    vertical-align: top;
    border-bottom: 1px solid #ebebeb;
  }
  thead th {
    font-weight: 500;
    font-size: 10px;
    white-space: nowrap;
  }
  tbody tr:last-child > * {
    border: 0;
  }
  tbody th {
    font-weight: 500;
    min-width: 125px;
    max-width: 180px;
    overflow-wrap: anywhere;
  }
  tbody th code {
    font-size: 10px;
    color: #384d42;
  }
  tbody th small {
    display: block;
    font-size: 9px;
    font-weight: 400;
    color: #8a8a8a;
    margin-top: 5px;
  }
  .type {
    font-size: 9px;
    line-height: 1.8;
    color: #825b99;
    overflow-wrap: anywhere;
    display: block;
    max-height: 95px;
    overflow: auto;
  }
  td p {
    font-size: 10px;
    line-height: 1.8;
    color: #616161;
    margin: 6px 0 0;
  }
  .coverage {
    font-size: 9px;
    color: #777;
    background: #f1f1f1;
    padding: 2px 5px;
    border-radius: 4px;
    white-space: nowrap;
  }
  .coverage.implemented {
    color: #176449;
    background: #e9f4ec;
  }
  .empty-properties {
    padding: 16px;
    font-size: 12px;
    color: #616161;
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
  .toc {
    padding: 42px 20px 20px 10px;
    position: sticky;
    top: 68px;
    height: fit-content;
  }
  .toc > span {
    font-size: 10px;
    font-weight: 600;
    display: block;
    margin-bottom: 12px;
  }
  .toc > a {
    display: block;
    font-size: 10px;
    color: #7b7b7b;
    padding: 6px 0 6px 12px;
    border-left: 1px solid #dedede;
  }
  .toc > a:first-of-type {
    color: #006b50;
    border-left-color: #008060;
  }
  .toc-note {
    margin-top: 34px;
    background: #f7faf7;
    border: 1px solid #e4ebe4;
    border-radius: 8px;
    padding: 16px;
  }
  .toc-note strong {
    display: block;
    margin: 10px 0 0;
    font-size: 12px;
    line-height: 1.6;
    font-weight: 600;
  }
  .toc-note p {
    font-size: 10px;
    line-height: 1.8;
    color: #7b7b7b;
    margin-bottom: 14px;
  }
  .toc-note a {
    font-size: 10px;
    color: #006b50;
  }
  .overview-heading {
    padding-top: 3px;
  }
  .framework-pill {
    display: inline-flex;
    align-items: center;
    font-size: 10px;
    color: #537260;
    border: 1px solid #e1e9e2;
    background: #f7faf7;
    border-radius: 20px;
    padding: 3px 9px;
    margin-bottom: 20px;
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
    gap: 22px;
    margin-bottom: 34px;
  }
  .primary {
    display: inline-flex;
    align-items: center;
    gap: 16px;
    padding: 9px 15px;
    font-size: 11px;
    font-weight: 600;
    background: #303030;
    color: #fff;
    border: 1px solid #202020;
    border-radius: 7px;
    box-shadow: inset 0 1px #ffffff29;
  }
  .overview-actions > a {
    font-size: 11px;
    color: #616161;
  }
  .overview-preview {
    border: 1px solid #dedede;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 6px 24px #00000004;
  }
  .mini-bar {
    background: #fafafa;
    border-bottom: 1px solid #e3e3e3;
    padding: 9px 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    font:
      9px ui-monospace,
      monospace;
    color: #8a8a8a;
  }
  .mini-dots {
    display: flex;
    gap: 4px;
  }
  .mini-dots i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #d9ddd9;
  }
  .mini-status {
    margin-left: auto;
    font-size: 8px;
    font-family: inherit;
    color: #648370;
  }
  .mini-app {
    padding: 22px;
    background: #f1f1f1;
  }
  .mini-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
  .mini-header h2 {
    font-size: 17px;
    margin: 0;
    font-weight: 650;
    letter-spacing: -0.4px;
  }
  .mini-header p {
    font-size: 10px;
    color: #777;
    margin: 3px 0 0;
  }
  .mini-grid {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    gap: 14px;
  }
  .mini-card {
    min-width: 0;
    background: #fff;
    border-radius: 8px;
    border: 1px solid #e3e3e3;
    padding: 15px;
  }
  .mini-card:first-child {
    padding: 0;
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
  .component-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  .component-card {
    padding: 16px;
    border: 1px solid #e3e3e3;
    border-radius: 8px;
    transition:
      border-color 0.15s,
      background 0.15s;
  }
  .component-card:hover {
    border-color: #9ab3a1;
    background: #fbfdfb;
  }
  .card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .card-icon {
    border: 1px solid #e3e8e3;
    background: #f7faf7;
    border-radius: 6px;
    padding: 6px;
    display: flex;
    color: #537260;
  }
  .card-arrow {
    color: #aaa;
    font-size: 13px;
  }
  .component-card h3 {
    font-size: 12px;
    margin: 0;
    font-weight: 600;
  }
  .component-card p {
    font-size: 10px;
    line-height: 1.8;
    color: #7b7b7b;
    margin: 7px 0 0;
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
  .compatibility-banner {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 16px;
    background: #eff5f1;
    border: 1px solid #dce6de;
    border-radius: 8px;
    font-size: 12px;
    line-height: 1.8;
    color: #365741;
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
  .visually-hidden {
    @apply sr-only;
  }
  @media (min-width: 1450px) {
    main {
      padding-inline: 62px;
    }
    .shell {
      grid-template-columns: 260px minmax(0, 1fr) 210px;
    }
  }
  @media (max-width: 1150px) {
    .shell {
      grid-template-columns: 220px minmax(0, 1fr);
    }
    .toc {
      display: none;
    }
    main {
      padding: 32px;
    }
    .topbar {
      gap: 45px;
    }
    .component-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  @media (max-width: 800px) {
    .topbar {
      padding: 0 20px;
      height: 60px;
      gap: 30px;
    }
    .topbar nav {
      gap: 18px;
    }
    .header-end {
      gap: 12px;
    }
    .upstream,
    .svelte-badge {
      display: none;
    }
    .shell {
      grid-template-columns: 190px minmax(0, 1fr);
    }
    .shell > aside:first-child {
      top: 60px;
      height: calc(100dvh - 60px);
    }
    .sidebar-inner {
      padding: 20px 12px;
    }
    .component-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .component-meta {
      align-items: flex-start;
      flex-direction: column;
      gap: 8px;
    }
    .overview-heading h1 {
      font-size: 38px;
    }
    .mini-grid {
      grid-template-columns: 1fr;
    }
    .feature-strip {
      grid-template-columns: 1fr;
      gap: 14px;
    }
    .feature-strip small {
      margin-top: 0;
    }
    .title-row {
      flex-wrap: wrap;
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
    .tabs button {
      padding: 4px 7px;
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
      inset: 60px 0 0 0;
      height: calc(100dvh - 60px);
      background: white;
      z-index: 25;
      border: 0;
    }
    .topbar nav {
      display: none;
    }
    .menu-toggle {
      display: block;
      border: 1px solid #dedede;
      background: #fff;
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 11px;
      color: #616161;
    }
    .brand {
      font-size: 22px;
    }
    .brand-symbol {
      font-size: 32px;
    }
    .sidebar-inner {
      max-width: 420px;
      margin: auto;
      padding: 22px;
    }
    .sidebar-inner nav a {
      padding: 9px 10px;
      font-size: 13px;
    }
    main {
      padding: 28px 20px;
    }
    .breadcrumb {
      margin-bottom: 22px;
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
    .component-grid {
      gap: 10px;
    }
    .component-card {
      padding: 13px;
    }
    .mini-app {
      padding: 14px;
    }
    .preview-footer > span:last-child {
      display: none;
    }
    .page-footer {
      flex-direction: column;
    }
    .title-row {
      gap: 10px;
    }
    .preview-actions > button:first-child,
    .preview-actions > span {
      display: none;
    }
    .api-section .section-heading {
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .coverage {
      white-space: normal;
    }
    th,
    td {
      padding: 10px;
    }
    .component-meta code {
      font-size: 9px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      scroll-behavior: auto !important;
      transition: none !important;
    }
  }
</style>
