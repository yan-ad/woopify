<script lang="ts">
  import catalog from './catalog.json';
  let { route, onsection }: { route: string; onsection: (section: string) => void } = $props();
  let filter = $state('');
  const groups = [...new Set(catalog.map((component) => component.category))];
  const title = (name: string) =>
    name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b[A-Z]/g, (letter, offset) => (offset ? letter.toLowerCase() : letter));
</script>

<div class="sidebar-card">
  <div class="product-header">
    <a class="back" href="#overview">↶ Polaris <span aria-hidden="true">⇤</span></a>
    <strong>App Home (Svelte)</strong>
    <div class="version">v2.0 <span>latest</span> ↕</div>
    <label class="filter"
      ><span aria-hidden="true">☷</span><input
        type="search"
        aria-label="Filter components"
        placeholder="Filter"
        bind:value={filter}
      /></label
    >
  </div>
  <nav aria-label="Documentation">
    <div class="intro">
      <a href="#overview" aria-current={route === 'overview' ? 'page' : undefined}>Overview</a><a
        href="#getting-started">Getting started</a
      ><a href="#compatibility">Compatibility</a>
    </div>
    <details open>
      <summary>Web components</summary><a class="overview" href="#overview">Overview</a>
      {#each groups as group}
        {@const components = catalog.filter(
          (component) =>
            component.category === group &&
            (component.name + ' ' + component.description)
              .toLowerCase()
              .includes(filter.toLowerCase()),
        )}
        {#if components.length}<details
            class="category"
            open={!!filter || components.some((component) => component.slug === route)}
          >
            <summary>{group}</summary>
            {#each components as component}<a
                class="component"
                class:active={route === component.slug}
                href={`#${component.slug}`}
                aria-current={route === component.slug ? 'page' : undefined}
                >{title(component.name)}</a
              >
              {#if route === component.slug}<div class="sections">
                  {#each [['preview-section', 'Interactive example'], ['api-section', 'Properties'], ['examples-section', 'Examples']] as [section, label]}<a
                      href={`#${route}`}
                      onclick={(event) => {
                        event.preventDefault();
                        onsection(section);
                      }}>{label}</a
                    >{/each}
                </div>{/if}
            {/each}
          </details>{/if}
      {/each}
      {#if !catalog.some((component) => component.name
          .toLowerCase()
          .includes(filter.toLowerCase()))}<p class="empty">No matching components</p>{/if}
    </details>
  </nav>
</div>

<style>
  .sidebar-card {
    min-height: 100%;
    background: #f6f6f7;
    border-radius: 8px;
    overflow: clip;
    color: #616569;
    font:
      13px/20px Inter,
      system-ui,
      sans-serif;
  }
  .product-header {
    padding: 16px;
    background: linear-gradient(#baf1dd, #e8f5ef 80%, #f6f6f7);
    border-bottom: 1px solid #d8dadd;
  }
  a {
    text-decoration: none;
    color: inherit;
  }
  .back {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 600;
  }
  strong {
    display: block;
    font-size: 16px;
    color: #272b2e;
  }
  .version {
    margin: 6px 0 16px;
    font:
      12px ui-monospace,
      monospace;
  }
  .version span {
    color: #244f43;
  }
  .filter {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    height: 32px;
    box-sizing: border-box;
    border: 1px solid #8b9094;
    border-radius: 8px;
    background: #fafbfb;
  }
  input {
    min-width: 0;
    width: 100%;
    border: 0;
    background: transparent;
    font: inherit;
    color: #303438;
  }
  nav {
    padding: 12px 16px 24px;
  }
  .intro {
    padding: 4px 0 16px;
    border-bottom: 1px solid #d8dadd;
    margin-bottom: 16px;
  }
  .intro a {
    display: block;
    padding: 5px 10px;
  }
  .intro a:not(:first-child) {
    padding-left: 22px;
    font-size: 12px;
  }
  summary {
    position: relative;
    list-style: none;
    cursor: pointer;
    padding: 6px 0 6px 20px;
    font-weight: 600;
    color: #303438;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::before {
    content: '›';
    position: absolute;
    left: 3px;
    font-size: 18px;
    line-height: 20px;
  }
  details[open] > summary::before {
    transform: rotate(90deg);
  }
  .overview {
    display: block;
    padding: 6px 0 6px 30px;
  }
  .category {
    margin-left: 12px;
  }
  .component {
    position: relative;
    display: block;
    margin-left: 12px;
    padding: 4px 10px 4px 24px;
    border-radius: 8px;
  }
  .component.active {
    color: #303438;
    background: white;
    font-weight: 600;
  }
  .component.active::before {
    content: '';
    position: absolute;
    left: 12px;
    top: 7px;
    bottom: 7px;
    width: 3px;
    border-radius: 3px;
    background: #009b7d;
  }
  a:hover {
    color: #222;
    background-color: #eceeef;
  }
  .sections {
    padding: 4px 0 6px 36px;
  }
  .sections a {
    display: block;
    padding: 4px 0;
    font-size: 12px;
  }
  .empty {
    padding: 12px;
    font-size: 12px;
  }
  :is(a, summary, input):focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
</style>
