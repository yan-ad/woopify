<script lang="ts">
  import { docsHref } from './router';
  import catalog from './catalog.json';
  let { route, collapsed = $bindable(false) }: { route: string; collapsed?: boolean } = $props();
  const pages = [
    { slug: 'getting-started', name: 'Getting started', icon: 'welcome-learn-more' },

    { slug: 'toast', name: 'Toast', icon: 'format-status' },
  ];
  const icons = [
    'admin-generic',
    'info',
    'feedback',
    'screenoptions',
    'format-image',
    'admin-comments',
  ];
  const groups = [...new Set(catalog.map((c) => c.category))].map((name, index) => ({
    name,
    icon: icons[index % icons.length],
    children: catalog.filter((c) => c.category === name),
  }));
  groups
    .find((group) => group.name === 'Forms')
    ?.children.push({
      name: 'MapPicker',
      slug: 'map-picker',
      category: 'Forms',
      family: 'forms',
      description: 'Leaflet and Google Maps location picker',
      source: '#map-picker',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Forms')
    ?.children.push({
      name: 'Credit / Debit Field',
      slug: 'credit-debit-field',
      category: 'Forms',
      family: 'forms',
      description: 'Locally formatted payment fields',
      source: '#credit-debit-field',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Layout')
    ?.children.push({
      name: 'Collapsible',
      slug: 'collapsible',
      category: 'Layout',
      family: 'layout',
      description: 'Expandable order details',
      source: '#collapsible',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Feedback')
    ?.children.push({
      name: 'Stepper',
      slug: 'stepper',
      category: 'Feedback',
      family: 'feedback',
      description: 'Workflow milestones',
      source: '#stepper',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Forms')
    ?.children.push({
      name: 'PinInput',
      slug: 'pin-input',
      category: 'Forms',
      family: 'forms',
      description: 'PIN and OTP input',
      source: '#pin-input',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Overlays')
    ?.children.push({
      name: 'Loading',
      slug: 'loading',
      category: 'Overlays',
      family: 'overlays',
      description: 'Global loading state',
      source: '#loading',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Overlays')
    ?.children.push({
      name: 'SaveBar',
      slug: 'save-bar',
      category: 'Overlays',
      family: 'overlays',
      description: 'Unsaved changes',
      source: '#save-bar',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Layout')
    ?.children.push({
      name: 'DataTable',
      slug: 'data-table',
      category: 'Layout',
      family: 'layout',
      description: 'TanStack-powered data table',
      source: '#data-table',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups
    .find((group) => group.name === 'Layout')
    ?.children.push({
      name: 'AppRoot',
      slug: 'app-root',
      category: 'Layout',
      family: 'layout',
      description: 'WordPress app shell and header',
      source: '#app-root',
      props: [],
      actual: [],
    } as (typeof catalog)[number]);
  groups.push({
    name: 'Embeds',
    icon: 'embed-generic',
    children: [
      {
        name: 'MapPickerIframe',
        slug: 'map-picker-iframe',
        category: 'Embeds',
        family: 'embeds',
        description: 'Self-hosted map iframe for native host forms',
        source: '#map-picker-iframe',
        props: [],
        actual: [],
      } as (typeof catalog)[number],
    ],
  });
  for (const group of groups) group.children.sort((a, b) => a.name.localeCompare(b.name));
  let opened = $state('');
  let previousRoute = '';
  $effect(() => {
    if (route !== previousRoute) {
      previousRoute = route;
      opened =
        groups.find((group) => group.children.some((child) => child.slug === route))?.name ?? '';
    }
  });
</script>

<div id="adminmenuback"></div>
<nav id="adminmenuwrap" aria-label="Woopify documentation">
  <ul id="adminmenu">
    {#each pages as page}
      <li class="menu-top" class:current={route === page.slug}>
        <a
          class="menu-top"
          class:current={route === page.slug}
          href={docsHref(page.slug)}
          aria-current={route === page.slug ? 'page' : undefined}
          aria-label={page.name}
          title={collapsed ? page.name : undefined}
        >
          <div class={`wp-menu-image dashicons-before dashicons-${page.icon}`} aria-hidden="true">
            <br />
          </div>
          <div class="wp-menu-name">{page.name}</div>
        </a>
      </li>
    {/each}
    {#each groups as group, index}
      {@const active = group.children.some((child) => child.slug === route)}
      <li
        class="menu-top wp-has-submenu"
        class:wp-has-current-submenu={active}
        class:wp-menu-open={opened === group.name}
        class:wp-not-current-submenu={!active}
        class:expanded={opened === group.name}
      >
        <a
          href={docsHref(group.children[0].slug)}
          class="menu-top wp-has-submenu"
          class:wp-has-current-submenu={active}
          aria-label={group.name}
          aria-expanded={opened === group.name}
          aria-controls={`woopify-admin-group-${index}`}
          onclick={(event) => {
            event.preventDefault();
            opened = opened === group.name ? '' : group.name;
          }}
          onkeydown={(event) => {
            if (event.key === 'Escape') {
              opened = '';
              event.currentTarget.focus();
            }
          }}
        >
          <div class={`wp-menu-image dashicons-before dashicons-${group.icon}`} aria-hidden="true">
            <br />
          </div>
          <div class="wp-menu-name">{group.name}</div>
        </a>
        <ul id={`woopify-admin-group-${index}`} class="wp-submenu wp-submenu-wrap">
          <li class="wp-submenu-head" aria-hidden="true">{group.name}</li>
          {#each group.children as child}<li class:current={route === child.slug}>
              <a
                href={docsHref(child.slug)}
                class:current={route === child.slug}
                aria-current={route === child.slug ? 'page' : undefined}
                >{child.name.replace(/([a-z])([A-Z])/g, '$1 $2')}</a
              >
            </li>{/each}
        </ul>
      </li>
    {/each}
    <li id="collapse-menu">
      <button
        type="button"
        id="collapse-button"
        aria-label={collapsed ? 'Expand Main menu' : 'Collapse Main menu'}
        aria-expanded={!collapsed}
        onclick={() => (collapsed = !collapsed)}
        ><span class="collapse-button-icon" aria-hidden="true"></span><span
          class="collapse-button-label">Collapse Menu</span
        ></button
      >
    </li>
  </ul>
</nav>

<style>
  #adminmenuwrap {
    position: relative;
    float: none;
    min-height: 100%;
  }
  #adminmenuback {
    position: fixed;
    top: 32px;
    bottom: 0;
    left: 0;
  }
  #adminmenu {
    margin-top: 0;
  }
  :global(body:not(.folded)) #adminmenu .expanded > .wp-submenu {
    position: static;
    display: block;
    inset: auto;
    width: auto;
    box-shadow: none;
    border: 0;
    min-width: 0;
    box-sizing: border-box;
  }
  :global(body:not(.folded)) #adminmenu .expanded > .wp-submenu > li > a {
    padding: 5px 12px;
  }
  :global(body:not(.folded)) #adminmenu li:not(.expanded) > .wp-submenu {
    display: none;
  }
  #adminmenu .wp-submenu {
    max-height: 55dvh;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  :global(body.folded) #adminmenu li:hover > .wp-submenu,
  :global(body.folded) #adminmenu li:focus-within > .wp-submenu {
    display: block;
    left: 36px;
    top: 0;
  }
  @media (max-width: 782px) {
    #adminmenuback {
      top: 46px;
    }
  }
</style>
