# Woopify

![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00?logo=svelte&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6?logo=typescript&logoColor=white)
![WordPress](https://img.shields.io/badge/Built_for-WordPress-21759b?logo=wordpress&logoColor=white)
[![License: MIT](https://img.shields.io/badge/Original_code-MIT-green)](LICENSE)
![Status](https://img.shields.io/badge/Component_scope-100%25_complete-brightgreen)

**A Shopify-like experience for WordPress, built with Svelte 5.**

## Why Woopify?

> Why design two separate apps when we can build the experience once?

Woopify started with a practical goal: bring the familiarity of Shopify's app experience to WordPress, primarily for **KiriminAja WordPress plugins**, without maintaining two completely different UI design languages.

Our ambition is to deliver **roughly 85% of the Shopify user experience inside WordPress**: familiar components, consistent interactions, and an app shell that feels considered rather than bolted on. That is a design target—not a measured compatibility score or a claim of pixel-perfect parity.

Build the interface once with reusable Svelte components, then connect it to your own WordPress integration.

### Why not bring Polaris.js instead?

We want Shopify-like UX without Shopify admin authentication, App Bridge dependencies, or platform-locked workflows. Polaris React also requires React; Woopify is native Svelte 5, built for WordPress, with customizable labels and behavior.

## Component parity milestone

The current component-parity scope is **100% complete for this milestone**: all 50 reference components are implemented, alongside Woopify's Combobox, FilterBar, and WordPress app utilities. This is the project's scope-completion declaration, not a measured all-state pixel-equivalence score or official Shopify certification. See [parity status](docs/polaris-parity-status.md) for the scope and verification boundaries.

## What's included

- **52 documented components** for forms, layouts, actions, feedback, media, and overlays.
- **AppRoot + Page** for sticky headers, breadcrumbs, actions, and WordPress content integration.
- **Automatic primary colors** derived from the active WordPress admin menu.
- **`SaveBar` and `useToast`** for unsaved changes, navigation protection, and notifications.
- Searchable Combobox with async loading, custom single/multiple Select, and more.
- Live playgrounds, copyable Svelte examples, and an always-on WordPress core CSS environment for compatibility checks.

## Quick start

Requires **Svelte 5.20+** and a Svelte-capable build tool. **ESM only**: use `import`; CommonJS `require()` is not supported. JavaScript output uses `.js` files with `type: module`.

```sh
npm install @yan-ad/woopify
```

For local library development, run `npm run package` and `npm pack` in this repository, then install the generated `.tgz` in your app.

```svelte
<script lang="ts">
  import '@yan-ad/woopify/woopify.css';
  import { AppRoot, Page, Section, Stack, TextField, Button } from '@yan-ad/woopify';

  let account = $state('');
</script>

<AppRoot logo="/assets/logo.svg">
  <Page heading="Shipping settings" inlineSize="large">
    {#snippet primaryAction()}
      <Button variant="primary" onclick={() => console.log(account)}>Save settings</Button>
    {/snippet}

    <Section heading="KiriminAja account">
      <Stack gap="base">
        <TextField label="Account name" bind:value={account} />
      </Stack>
    </Section>
  </Page>
</AppRoot>
```

Components include scoped styles; consuming apps do not need Tailwind. If you use Tailwind v4, load `woopify.css` after it. Enqueue your compiled app assets on the relevant WordPress admin page and mount Svelte into your plugin's container. Authentication, nonces, permissions, server-side validation, and API requests remain your application's responsibility.

## Develop

```sh
npm ci
npm run dev
```

| Command              | Purpose                                       |
| -------------------- | --------------------------------------------- |
| `npm run validate`   | Formatting, lint, types, and client/SSR tests |
| `npm run build`      | Build only the component library in `dist/`   |
| `npm run build:docs` | Build the documentation app in `build/`       |
| `npm run package`    | Build the component library and declarations  |

Read more: [AppRoot](docs/app-root.md) · [Save bar](docs/save-bar.md) · [Toast](docs/toast.md) · [Theming](docs/theming.md) · [Development](docs/development.md) · [Parity status](docs/polaris-parity-status.md)

## License

Original Woopify code is licensed under **[MIT](LICENSE)**.

**Third-party assets have separate licenses.** The documentation uses **Lucide (ISC)** and SIL OFL fonts; the component package bundles neither icon-provider assets nor fonts, and the documentation's WordPress fixture is GPL-2.0-or-later. No Shopify Polaris icon assets are bundled. See [Third-party notices](THIRD_PARTY_NOTICES.md) for details.

Woopify is an independent implementation—not an official Shopify or WordPress package, a certified drop-in Polaris replacement, or a ready-to-install WordPress plugin. Shopify and Polaris are trademarks of Shopify Inc.; no affiliation or endorsement is claimed.

Icons can also wrap Lucide or other SVG-based Svelte icon components while retaining Woopify sizing. See [external icons](docs/icons.md).

### Deploy the docs

Import this repository into Vercel. Use **Vite**, build command **`npm run build:docs`**, and output directory **`build`**. The included `vercel.json` handles direct documentation URLs such as `/button`. No environment variables are required. See [deployment instructions](docs/development.md#deploy-documentation-to-vercel).

### Bring your own icons and fonts

Woopify ships no icon set or fonts. Pass icon components directly, or register names once for internal controls:

```ts
import { configureIcons } from '@yan-ad/woopify';
import { ChevronDown, ChevronLeft, ChevronRight, X, Check, CircleAlert } from '@lucide/svelte';
configureIcons({
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  x: X,
  check: Check,
  'alert-circle': CircleAlert,
});
```

Install your chosen provider separately; add the names used by your components. For SSR-scoped registries use `IconProvider`. Configure fonts with `--woopify-font-family`; system fonts are used otherwise. See [provider setup](docs/icons.md).

## Headless components

Use `import { Combobox } from "@yan-ad/woopify/headless"` for unstyled, application-owned buyer/checkout interfaces without bits-ui. See [Combobox](docs/headless-combobox.md) for snippets, remote-search integration, keyboard behavior, and a BuyerCombobox migration example.
