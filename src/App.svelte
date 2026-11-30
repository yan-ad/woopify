<script lang="ts">
  import Button from './lib/components/actions/Button.svelte';
  import { onMount } from 'svelte';
  import catalog from './docs/catalog.json';
  import ActionDemo from './docs/ActionDemo.svelte';
  import FormDemo from './docs/FormDemo.svelte';
  import LayoutDemo from './docs/LayoutDemo.svelte';
  import Playground from './docs/Playground.svelte';
  import ComponentExamples from './docs/ComponentExamples.svelte';
  import DocsSidebar from './docs/DocsSidebar.svelte';
  import ReferenceContent from './docs/ReferenceContent.svelte';
  import ThemeCustomizer from './docs/ThemeCustomizer.svelte';
  import { usage } from './docs/examples';
  import Icon from './lib/components/content/Icon.svelte';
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
      document.title = `${current?.name ?? (route === 'overview' ? 'Overview' : route === 'getting-started' ? 'Getting started' : 'Compatibility')} · Woopify`;
  });

  // oxlint-disable-next-line no-useless-escape -- Escape the closing script tag inside Svelte source.
  const quickstart = `<script lang="ts">\n  import { Page, Section, TextField, Button } from '@yan-ad/woopify';\n  let title = $state('Everyday tote');\n<\/script>\n\n<Page heading="Add product">\n  {#snippet primaryAction()}\n    <Button variant="primary" onclick={() => console.log(title)}>Save product</Button>\n  {/snippet}\n  <Section heading="Product details">\n    <TextField label="Product title" bind:value={title} />\n  </Section>\n</Page>`;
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
<button
  class="mobile-browse"
  type="button"
  onclick={() => (menu = !menu)}
  aria-expanded={menu}
  aria-controls="sidebar">{menu ? 'Close navigation' : 'Browse components'}</button
>
<div class="shell">
  <aside id="sidebar" class:menu-open={menu}>
    <DocsSidebar
      {route}
      onsection={(section) => {
        menu = false;
        const target = document.getElementById(section);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      }}
    />
  </aside>
  <main>
    {#if current}
      <div class="reference-title">
        <h1 id="main-content" tabindex="-1">{current.name.replace(/([a-z])([A-Z])/g, '$1 $2')}</h1>
        <a href={current.source} target="_blank" rel="noreferrer">Shopify reference ↗</a><button
          class="copy-markdown"
          type="button"
          onclick={() =>
            copy(
              `# ${current.name}\n\n${current.description}\n\n` + '```svelte\n' + code + '\n```',
            )}
          ><Icon type={copied ? 'check' : 'clipboard'} size="small" />{copied
            ? 'Copied'
            : 'Copy MD'}</button
        >
      </div>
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
          Original Woopify code is MIT licensed. Polaris icon assets retain the Shopify Design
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
          <ThemeCustomizer />
          <Button variant="primary" href="#getting-started"
            >Start building <Icon type="arrow-right" size="small" /></Button
          >
          <Button variant="tertiary" href="#compatibility"
            >View compatibility notes <Icon type="external" size="small" /></Button
          >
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

  .green-dot {
    display: inline-block;
    vertical-align: middle;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #248560;
    margin-right: 6px;
  }

  main {
    padding: 32px 28px 24px;
    min-width: 0;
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
  .preview-footer .green-dot {
    width: 4px;
    height: 4px;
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
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 34px;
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
    .component-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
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

    .component-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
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
