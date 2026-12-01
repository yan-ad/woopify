# @yan-ad/woopify

**A Shopify-like UI for WordPress. The primary target is KiriminAja WordPress plugins.**

Woopify is a Svelte 5 component library inspired by Shopify Polaris. It brings familiar app-style layouts, forms, actions, feedback, and overlays to WordPress plugin interfaces, with KiriminAja WordPress plugins as its main integration target.

This repository contains the component library and an interactive documentation app with playgrounds, live previews, and copyable Svelte examples.

## Status

Woopify is an independent, early-stage library. It is not an official Shopify or WordPress package and does not claim complete Polaris API, behavior, or pixel parity. See [the parity status](docs/polaris-parity-status.md) for known gaps.

The library provides UI components, **not** a ready-to-install WordPress plugin, PHP integration, shipping API client, or KiriminAja service implementation.

## Requirements

- Svelte 5.20 or newer.
- A Svelte-capable build tool, such as Vite or SvelteKit.
- For repository development, a current Node.js LTS version and npm.

## Install

Once the package is published or available in your configured registry:

```sh
npm install @yan-ad/woopify svelte
```

For local integration before publication, build and pack it from this repository:

```sh
npm ci
npm run package
npm pack
```

Then install the resulting `.tgz` file in the consuming plugin frontend. Renaming the package does not publish it to npm.

## Usage

```svelte
<script lang="ts">
  import { Page, Section, TextField, Switch, Button } from '@yan-ad/woopify';

  let apiKey = $state('');
  let enabled = $state(false);
  let saving = $state(false);

  async function saveSettings() {
    saving = true;
    try {
      // Persist settings through your authenticated WordPress integration.
      // Supply your own REST endpoint, permissions, validation, and nonce handling.
    } finally {
      saving = false;
    }
  }
</script>

<Page heading="KiriminAja settings">
  {#snippet primaryAction()}
    <Button variant="primary" loading={saving} onclick={saveSettings}>Save settings</Button>
  {/snippet}

  <Section heading="Shipping integration">
    <TextField label="API key" bind:value={apiKey} />
    <Switch label="Enable KiriminAja shipping" bind:checked={enabled} />
  </Section>
</Page>
```

Components ship with compiled, scoped styling. Consumers do not need to configure Tailwind or import a global reset. Host-page CSS can still affect native HTML elements; scoped CSS is not a Shadow DOM isolation boundary.

Use Svelte snippets for named content, `onclick` / `onchange` callbacks for events, and `bind:value` / `bind:checked` for supported state. Give icon-only actions an `accessibilityLabel`.

## Theme stylesheet

Import the app theme after Tailwind v4:

```css
@import 'tailwindcss';
@import '@yan-ad/woopify/woopify.css';

:root {
  --woopify-primary: #008060;
  --woopify-primary-foreground: #ffffff;
}
```

Without Tailwind, import `@yan-ad/woopify/woopify.css` from your app entry. Component geometry remains scoped; the stylesheet supplies app styles, theme tokens, and optional namespaced Tailwind utilities. The current dark primary remains the default. Use the **Primary color** input in the Overview hero to theme primary controls and contrast-adjusted documentation accents live. The picker prefers white on saturated colors and deepens the rendered shade when needed to meet 4.5:1 label contrast; light colors use black. Critical/error and disabled colors are preserved.

See [theming](docs/theming.md) for scoped themes, contrast fallbacks, and token details. Restart the dev server after changing the style compiler so old compiled colors are not cached.

## Using Woopify in a WordPress plugin

1. Build a Svelte frontend that imports Woopify.
2. Add a dedicated mount element to the plugin's WordPress admin page.
3. Enqueue the frontend's built JavaScript and CSS with WordPress enqueue APIs, restricted to that plugin page. Include all emitted assets and use the build manifest when filenames are hashed.
4. Mount the Svelte application into that element. The package is not intended to run directly as an uncompiled browser script.
5. Keep WordPress capability checks, REST authentication/nonces, input validation, escaping, secrets, and KiriminAja API requests in the appropriate server-side integration.

Woopify does not require Shopify App Bridge for its local components. Shopify-specific services such as authentication, resource pickers, and admin navigation are not provided or emulated.

## Development

```sh
npm ci
npm run dev
```

Open the URL printed by Vite to browse components, change playground properties, and inspect the examples.

| Command                    | Purpose                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `npm run dev`              | Start the documentation app.                                     |
| `npm run format`           | Format source and configuration with Oxfmt.                      |
| `npm run lint:fix`         | Apply safe Oxlint fixes.                                         |
| `npm run validate`         | Check formatting, lint, Svelte/TypeScript, and client/SSR tests. |
| `npm run build`            | Build the documentation app into `build/`.                       |
| `npm run package`          | Build distributable components and types into `dist/`.           |
| `npm run test:playgrounds` | Check all playground routes against a running local docs server. |
| `npm run examples:sync`    | Refresh reference example data.                                  |
| `npm run audit:polaris`    | Compare local baseline previews with Shopify reference output.   |

Zed settings and tasks are included. See [development tooling](docs/development.md) for extension setup. Browser scripts may require installed Playwright Chromium or `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` pointing to a compatible browser.

## Project structure

- `src/lib/`: reusable Svelte components and public exports.
- `src/docs/`: playgrounds, reference data, and live examples.
- `src/App.svelte`: documentation application.
- `tests/`: client and SSR regression tests.
- `scripts/`: packaging, reference sync, and comparison tools.
- `docs/`: developer guidance and parity reports.

## License and third-party assets

Original library code is covered by the [MIT license](LICENSE). Existing copyright notices are retained.

**Important for WordPress use:** bundled Polaris icons have Shopify's separate Design System License, not the project's MIT license. Review its terms for the intended WordPress/KiriminAja use case and replace or separately license assets where necessary. Do not assume the library's MIT license grants unrestricted use of third-party icons, reference documentation, fonts, or branding.

See [third-party notices](THIRD_PARTY_NOTICES.md). Shopify and Polaris are trademarks of Shopify Inc. WordPress and KiriminAja names identify the intended ecosystem and integration target; no endorsement is claimed.

### Unsaved changes

Use `useSaveBar` to show a floating save/discard bar with navigation protection. See [Save bar usage and router integration](docs/save-bar.md), or the Save bar page in the documentation app.

### Toast notifications

Use `useToast()` for compact, top-centered notifications with hover/focus dismissal and pausable timers. See [Toast usage](docs/toast.md) or the Toast page in the documentation app.

### WordPress app shell

Wrap plugin pages in `AppRoot` for a compact header, breadcrumbs, actions, and automatic WordPress content-gutter removal. See [AppRoot usage](docs/app-root.md).
