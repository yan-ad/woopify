<script lang="ts">
  import { docsHref } from './router';
  import { tick, untrack } from 'svelte';
  import catalog from './catalog.json';
  import reference from './reference-pages.json';
  import Icon from '../lib/components/content/Icon.svelte';
  import { sectionId } from './doc-sections';

  let { route, onsection }: { route: string; onsection: (section: string) => void } = $props();
  let filter = $state('');
  let activeSection = $state('docs-properties');
  let opened = $state<Record<string, boolean>>({});
  const groups = [...new Set(catalog.map((component) => component.category))];
  const current = $derived(catalog.find((component) => component.slug === route));
  const page = $derived(
    current
      ? (reference.pages as Record<string, { guidance: { title: string }[] }>)[current.name]
      : undefined,
  );
  const sections = $derived([
    { id: 'docs-properties', title: 'Properties' },
    { id: 'docs-examples', title: 'Examples' },
    ...(page?.guidance ?? []).map((item) => ({ id: sectionId(item.title), title: item.title })),
  ]);
  const title = (name: string) =>
    name
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/\b[A-Z]/g, (letter, offset) => (offset ? letter.toLowerCase() : letter));
  const matches = (component: (typeof catalog)[number]) =>
    (component.name + ' ' + component.description)
      .toLowerCase()
      .includes(filter.trim().toLowerCase());

  $effect(() => {
    const category = current?.category;
    if (category)
      untrack(() => {
        opened = { ...opened, [category]: true };
      });
    activeSection = 'docs-properties';
  });

  $effect(() => {
    const targets = sections;
    const selectedRoute = route;
    if (
      !current ||
      typeof document === 'undefined' ||
      typeof CSS === 'undefined' ||
      typeof CSS.supports !== 'function'
    )
      return;
    let stopped = false;
    let observer: IntersectionObserver | undefined;
    let resize: ResizeObserver | undefined;
    let frame = 0;
    const update = () => {
      if (stopped) return;
      const available = targets
        .map((target) => ({ ...target, element: document.getElementById(target.id) }))
        .filter((target) => target.element);
      const reached = available.filter(
        (target) => target.element!.getBoundingClientRect().top <= 140,
      );
      activeSection = (reached.at(-1) ?? available[0])?.id ?? 'docs-properties';
    };
    const queue = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    void tick().then(() => {
      if (stopped || selectedRoute !== route) return;
      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(queue, { rootMargin: '-10% 0px -80% 0px' });
        for (const target of targets) {
          const element = document.getElementById(target.id);
          if (element) observer.observe(element);
        }
        window.addEventListener('scroll', queue, { passive: true });
      }
      document.addEventListener('scrollend', update);
      window.addEventListener('resize', queue);
      if (typeof ResizeObserver !== 'undefined') {
        resize = new ResizeObserver(queue);
        const main = document.querySelector('main');
        if (main) resize.observe(main);
      }
      update();
    });
    return () => {
      stopped = true;
      observer?.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('scrollend', update);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  });
</script>

<div class="sidebar-card">
  <div class="product-header">
    <a class="back" href={docsHref('getting-started')}
      ><Icon type="arrow-left" size="small" /><span>Woopify</span></a
    >
    <strong>Component reference</strong>
    <div class="version"><span>@yan-ad/woopify</span><span class="version-badge">0.1</span></div>
    <label class="filter"
      ><Icon type="filter" size="small" /><input
        type="search"
        aria-label="Filter components"
        placeholder="Filter"
        bind:value={filter}
      /></label
    >
  </div>
  <nav aria-label="Documentation">
    <div class="intro">
      {#each [['overview', 'Overview'], ['getting-started', 'Getting started'], ['compatibility', 'Compatibility'], ['save-bar', 'Save bar'], ['toast', 'Toast']] as [slug, label]}<a
          href={docsHref(slug)}
          aria-current={route === slug ? 'page' : undefined}>{label}</a
        >{/each}
    </div>
    {#each groups as group}
      {@const components = catalog.filter(
        (component) => component.category === group && matches(component),
      )}
      {#if components.length}
        <details
          class="category"
          open={!!filter || !!opened[group]}
          ontoggle={(event) => {
            if (!filter && opened[group] !== event.currentTarget.open)
              opened = { ...opened, [group]: event.currentTarget.open };
          }}
        >
          <summary
            ><span class="chevron"><Icon type="chevron-right" /></span><span
              >{group === 'Feedback and status' ? 'Feedback and status indicators' : group}</span
            ></summary
          >
          {#each components as component}
            <a
              class="component"
              class:current={route === component.slug}
              href={docsHref(component.slug)}
              aria-current={route === component.slug ? 'page' : undefined}
              >{title(component.name)}</a
            >
            {#if route === component.slug}
              <div class="sections" aria-label={`${title(component.name)} sections`}>
                {#each sections as section}<a
                    href={`#${section.id}`}
                    data-section={section.id}
                    class:active={activeSection === section.id}
                    aria-current={activeSection === section.id ? 'location' : undefined}
                    onclick={(event) => {
                      event.preventDefault();
                      activeSection = section.id;
                      onsection(section.id);
                    }}>{section.title}</a
                  >{/each}
              </div>
            {/if}
          {/each}
        </details>
      {/if}
    {/each}
    {#if !catalog.some(matches)}<p class="empty" role="status">No matching components</p>{/if}
  </nav>
</div>

<style>
  .sidebar-card {
    min-height: 100%;
    background: #f6f6f7;
    color: #6d7175;
    font:
      13px/20px Inter,
      system-ui,
      sans-serif;
  }
  .product-header {
    padding: 20px 16px 16px;
    border-bottom: 1px solid #dedfe2;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  .back {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
    color: #4a4f53;
    font-size: 12px;
    font-weight: 500;
  }
  strong {
    display: block;
    color: #272b2e;
    font-size: 16px;
    font-weight: 600;
  }
  .version {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 6px 0 16px;
    font:
      11px/18px ui-monospace,
      monospace;
  }
  .version-badge {
    padding: 0 5px;
    border: 1px solid #dedfe2;
    border-radius: 4px;
  }
  .filter {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    box-sizing: border-box;
    padding: 4px 8px;
    border: 1px solid #c9cccf;
    border-radius: 8px;
    background: #fff;
    color: #7c8287;
  }
  input {
    width: 100%;
    min-width: 0;
    border: 0;
    padding: 0;
    background: transparent;
    color: #303438;
    font: inherit;
  }
  .filter:focus-within {
    outline: 2px solid #5083f0;
    outline-offset: 1px;
  }
  .filter input:focus-visible {
    outline: none;
  }
  nav {
    padding: 12px 12px 24px;
  }
  .intro {
    margin: 0 4px 14px;
    padding: 0 0 14px;
    border-bottom: 1px solid #dedfe2;
  }
  .intro a {
    display: block;
    padding: 5px 8px;
    border-radius: 6px;
  }
  .intro a[aria-current='page'] {
    color: #25292c;
    font-weight: 600;
  }
  summary {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 6px 4px;
    color: #363a3e;
    font-weight: 600;
    list-style: none;
    cursor: pointer;
    border-radius: 6px;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .chevron {
    display: inline-flex;
    flex: none;
    color: #969ca2;
    transition: transform 120ms ease;
  }
  details[open] > summary > .chevron {
    transform: rotate(90deg);
    color: #4a4f53;
  }
  .category {
    margin-left: 0;
  }
  .category > summary {
    color: #6d7175;
    font-weight: 400;
  }
  .category[open] > summary {
    color: #25292c;
    font-weight: 600;
  }
  .component {
    display: block;
    margin-left: 26px;
    padding: 6px 8px;
    border-radius: 7px;
  }
  .component.current {
    color: #25292c;
    font-weight: 600;
  }
  .sections {
    margin: 0 0 6px 12px;
    scroll-target-group: auto;
  }
  .sections a {
    display: block;
    position: relative;
    padding: 5px 8px 5px 26px;
    margin: 1px 0;
    border-radius: 9px;
    font-size: 12px;
  }
  .sections a.active {
    background: #fff;
    color: #25292c;
  }
  .sections a.active::before {
    content: '';
    position: absolute;
    inset-inline-start: 14px;
    inset-block: 8px;
    width: 3px;
    border-radius: 3px;
    background: var(--woopify-sidebar-indicator, #009b7d);
  }
  a:hover,
  summary:hover {
    color: #25292c;
    background-color: #eceef0;
  }
  .sections a.active:hover {
    background: #fff;
  }
  .empty {
    padding: 12px;
    margin: 0;
    font-size: 12px;
  }
  :is(a, summary):focus-visible {
    outline: 2px solid #005bd3;
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .chevron {
      transition: none;
    }
  }
</style>
