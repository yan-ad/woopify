<script lang="ts">
  import { docsHref } from './router';
  let { onmenu }: { onmenu: () => void } = $props();
</script>

<div id="wpadminbar" class="nojq">
  <nav class="quicklinks" id="wp-toolbar" aria-label="WordPress toolbar">
    <ul id="wp-admin-bar-root-default" class="ab-top-menu">
      <li id="wp-admin-bar-menu-toggle">
        <a
          class="ab-item"
          href="#sidebar"
          onclick={(event) => {
            event.preventDefault();
            onmenu();
          }}
          ><span class="ab-icon" aria-hidden="true"></span><span class="screen-reader-text"
            >Toggle admin menu</span
          ></a
        >
      </li>
      <li id="wp-admin-bar-wp-logo">
        <a class="ab-item" href={docsHref('getting-started')}
          ><span class="ab-icon" aria-hidden="true"></span><span class="screen-reader-text"
            >About this WordPress simulation</span
          ></a
        >
      </li>
      <li id="wp-admin-bar-site-name">
        <a class="ab-item" href={docsHref('getting-started')}>Woopify Playground</a>
      </li>
      <li id="wp-admin-bar-updates">
        <a class="ab-item" href={docsHref('getting-started')}
          ><span class="ab-icon" aria-hidden="true"></span><span class="ab-label">3</span><span
            class="screen-reader-text"
          >
            simulated updates</span
          ></a
        >
      </li>
      <li id="wp-admin-bar-new-content">
        <a class="ab-item" href={docsHref('getting-started')}
          ><span class="ab-icon" aria-hidden="true"></span><span class="ab-label">New</span></a
        >
      </li>
    </ul>
    <ul id="wp-admin-bar-top-secondary" class="ab-top-secondary ab-top-menu">
      <li id="wp-admin-bar-my-account">
        <a class="ab-item" href={docsHref('getting-started')}
          >Howdy, <span class="display-name">Developer</span></a
        >
      </li>
    </ul>
  </nav>
</div>
