<script lang="ts">
  import { docsHref } from './router';
  import { Banner, Badge } from '../lib';
  import CodePanel from './CodePanel.svelte';
  const create =
    'npm create vite@latest woopify-admin -- --template svelte-ts\ncd woopify-admin\nnpm install';
  const install =
    'npm install @yan-ad/woopify\n# Optional icon provider used by the examples:\nnpm install @lucide/svelte';
  const entry = `import { mount } from 'svelte';\nimport { configureIcons } from '@yan-ad/woopify';\nimport { X, CircleAlert } from '@lucide/svelte';\nconfigureIcons({ x: X, 'alert-circle': CircleAlert });\nimport '@yan-ad/woopify/woopify.css';\nimport App from './App.svelte';\n\nconst target = document.getElementById('woopify-admin');\nif (target) mount(App, { target });`;
  const app =
    `<script lang="ts">\n  import { AppRoot, Page, Section, TextField, SaveBar, useToast } from '@yan-ad/woopify';\n  let title = $state('My account');\n  let saved = $state(title);\n  let open = $state(false);\n  const toast = useToast();\n<` +
    `/script>\n\n<AppRoot>\n  <Page heading="Shipping settings" inlineSize="large">\n    <Section heading="Account">\n      <TextField label="Account name" bind:value={title}\n        oninput={() => open = title !== saved} />\n    </Section>\n  </Page>\n  <SaveBar bind:open\n    onSave={() => {\n      // Replace with your authenticated WordPress REST request.\n      saved = title;\n      toast.show('Settings saved');\n    }}\n    onDiscard={() => { title = saved; }} />\n</AppRoot>`;
  const vite = `import { defineConfig } from 'vite';\nimport { svelte } from '@sveltejs/vite-plugin-svelte';\n\nexport default defineConfig({\n  plugins: [svelte()],\n  base: './',\n  build: {\n    manifest: true,\n    outDir: '../build',\n    emptyOutDir: true,\n    rollupOptions: { input: 'src/main.ts' },\n  },\n});`;
  const php = `<?php\n/**\n * Plugin Name: Woopify Admin Example\n */\nif (!defined('ABSPATH')) { exit; }\n\nadd_action('admin_menu', function () {\n    add_menu_page('Shipping settings', 'Shipping settings', 'manage_options',\n        'woopify-settings', function () {\n            if (!current_user_can('manage_options')) { return; }\n            echo '<div id="woopify-admin"></div>';\n        }, 'dashicons-admin-generic');\n});\n\nadd_action('admin_enqueue_scripts', function ($hook) {\n    if ($hook !== 'toplevel_page_woopify-settings') { return; }\n    $path = plugin_dir_path(__FILE__) . 'build/.vite/manifest.json';\n    if (!file_exists($path)) { return; }\n    $manifest = json_decode(file_get_contents($path), true);\n    $entry = $manifest['src/main.ts'] ?? null;\n    if (!$entry) { return; }\n    $base = plugin_dir_url(__FILE__) . 'build/';\n    // Collect CSS from the entry and its static imports.\n    $seen = []; $css = [];\n    $collect = function ($key) use (&$collect, &$seen, &$css, $manifest) {\n        if (isset($seen[$key]) || !isset($manifest[$key])) { return; }\n        $seen[$key] = true;\n        foreach ($manifest[$key]['imports'] ?? [] as $import) { $collect($import); }\n        foreach ($manifest[$key]['css'] ?? [] as $file) { $css[$file] = true; }\n    };\n    $collect('src/main.ts');\n    foreach (array_keys($css) as $index => $file) {\n        wp_enqueue_style('woopify-admin-' . $index, $base . $file, [], null);\n    }\n    wp_enqueue_script_module('woopify-admin', $base . $entry['file'], [], null);\n});`;
</script>

<div class="getting-started">
  <div><Badge tone="success">Built for Svelte 5</Badge></div>
  <h1 id="main-content" tabindex="-1">Build once. Feel familiar everywhere.</h1>
  <p>
    <strong>A Shopify-like experience for WordPress.</strong> Woopify brings reusable Svelte components
    to plugin interfaces, starting with KiriminAja WordPress plugins.
  </p>
  <p>
    Why design two separate apps when we can build the experience once? Our goal is roughly <strong
      >85% of the Shopify user experience inside WordPress</strong
    >—a product vision, not a measured parity score.
  </p>
  <h2>Why Woopify?</h2>
  <p>
    Familiar UI without Shopify admin authentication, App Bridge dependencies, or React. Build with
    native Svelte 5, customizable workflows, and styling that follows your WordPress admin theme.
  </p>

  <h2>1. Install</h2>
  <p>Start with a Svelte 5.20+ project and a current Node.js LTS release.</p>
  <CodePanel code={install} language="bash" />
  <details>
    <summary>Starting from an empty project?</summary>
    <div class="setup-details">
      <CodePanel code={create} language="bash" />
      <p>
        Remove Vite’s starter global CSS. For a WordPress plugin, keep the frontend in a <code
          >frontend/</code
        > folder inside your plugin.
      </p>
    </div>
  </details>

  <h2>2. Build your page</h2>
  <p>
    Use AppRoot for the app shell, Page for its heading and actions, and components for the content.
    SaveBar and Toast handle feedback without Shopify’s runtime.
  </p>
  <CodePanel code={app} />
  <p>
    Import <code>@yan-ad/woopify/woopify.css</code> once in your app entry. No Tailwind setup is required.
    Fonts and icons are application-owned; register your chosen icons before mounting (see the mount-entry
    example) and set --woopify-font-family for a custom font. This example saves local state only—connect
    your backend before marking changes saved.
  </p>

  <h2>3. Mount in WordPress</h2>
  <p>
    Register an admin page, add a mount element, and enqueue your built JavaScript and CSS only on
    that page. WordPress already provides its admin styles; do not ship the playground’s CSS fixture
    in your plugin.
  </p>
  <details>
    <summary>Complete Vite and WordPress setup</summary>
    <div class="setup-details">
      <h3>Mount entry · src/main.ts</h3>
      <CodePanel code={entry} language="typescript" />
      <p>
        Use <code>&lt;div id="woopify-admin"&gt;&lt;/div&gt;</code> in your Vite index.html for standalone
        development too.
      </p>
      <h3>Build configuration · vite.config.ts</h3>
      <CodePanel code={vite} language="typescript" />
      <p>
        This assumes <code>frontend/</code> is inside the plugin directory. The generated output
        goes to <code>build/</code>; keep that directory dedicated to generated files.
      </p>
      <h3>Plugin loader · woopify-example.php</h3>
      <CodePanel code={php} language="php" />
      <p>
        The loader requires WordPress 6.5+. Activate the plugin, run the build, and open Shipping
        settings. Deploy the complete build directory, including its manifest and chunks.
      </p>
      <CodePanel
        code={'npm run dev\n# Build assets for WordPress:\nnpm run build'}
        language="bash"
      />
      <p>
        This loader uses production assets. Connecting WordPress to Vite’s development server
        requires separate module-client and CORS configuration.
      </p>
    </div>
  </details>
  <p>
    AppRoot automatically removes WordPress content gutters and detects the admin’s primary color.
    Your app owns routing, API requests, permissions, validation, and nonce handling. Never put
    private credentials in the frontend bundle.
  </p>

  <h2>Go further</h2>
  <p>
    <a href={docsHref('app-root')}>AppRoot and page headers</a> ·
    <a href={docsHref('save-bar')}>Unsaved changes</a>
    ·
    <a href={docsHref('toast')}>Toast notifications</a>
    · <a href={docsHref('data-table')}>DataTable</a>
  </p>
  <p>
    Find individual components in the sidebar. Each includes a live playground and copyable Svelte
    examples.
  </p>

  <details>
    <summary>Compatibility and licensing</summary>
    <div class="setup-details">
      <Banner tone="info"
        >Woopify is independent—not an official Shopify or WordPress package or a certified drop-in
        Polaris replacement.</Banner
      >
      <p>
        The current agreed component scope is complete. That does not mean exhaustive pixel-perfect
        parity or browser/accessibility certification. Svelte props, snippets, bindings, and
        callbacks replace web-component attributes.
      </p>
      <ul>
        <li>
          Scoped styles protect against tested WordPress core conflicts, not every plugin
          stylesheet.
        </li>
        <li>Shopify authentication and hosted resource services are outside scope.</li>
        <li>
          MoneyField uses numeric strings; layout queries support the documented single comparison
          and fallback.
        </li>
        <li>
          Original code is MIT; Lucide is ISC; fonts use SIL OFL. The documentation-only WordPress
          fixture is GPL-2.0-or-later.
        </li>
      </ul>
      <p>
        Review LICENSE and THIRD_PARTY_NOTICES.md before redistribution. Shopify and Polaris are
        Shopify Inc. trademarks; no endorsement is claimed.
      </p>
    </div>
  </details>
</div>

<style>
  .getting-started {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    min-width: 0;
  }
  h1 {
    margin: 0;
    font-size: 32px;
    line-height: 1.2;
    letter-spacing: -0.8px;
  }
  details {
    border-top: 1px solid #ebebeb;
    padding-top: 12px;
  }
  summary {
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #303030;
  }
  summary:focus-visible {
    outline: 2px solid #5083f0;
    outline-offset: 4px;
  }
  .setup-details {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding-block: 16px 4px;
  }
  h3 {
    margin: 0;
    font-size: 15px;
  }
  h2 {
    margin: 12px 0 0;
    font-size: 20px;
    line-height: 28px;
  }
  p,
  li {
    font-size: 14px;
    line-height: 1.7;
    color: #4a4a4a;
  }
  p,
  ul {
    margin: 0;
  }
  ul {
    padding-inline-start: 20px;
    list-style: disc;
  }
  a {
    color: #2271b1;
    text-decoration: underline;
  }
</style>
