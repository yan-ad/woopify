# Development tooling

## Setup

Run `npm ci` to install the pinned project dependencies. Oxlint 1.95.0 and Oxfmt 0.80.0 are local development dependencies; no global installation is required.

## Zed

Install the **Oxc** (`oxc`) and **Svelte** (`svelte`) extensions from Zed's Extensions panel, then reopen the workspace or restart its language servers. The Oxc extension requires Zed 0.205.0 or newer.

The project settings in `.zed/settings.json`:

- Use local Oxlint and Oxfmt binaries, matching the npm scripts.
- Format on save with Oxfmt for Svelte, TypeScript, JavaScript, JSON/JSONC, CSS, HTML, and Markdown.
- Enable Oxlint fixes when formatting JavaScript, TypeScript, and Svelte.
- Preserve the Svelte and default language servers for completion, type checking, and component diagnostics.
- Use two spaces, LF endings, and a preferred line length of 100 columns.

Use **task: spawn** for the validation, formatting, lint-fix, and docs-server tasks supplied in `.zed/tasks.json`. Editor integration requires the extensions and has not been exercised inside a running Zed instance.

## Commands

| Command                | Purpose                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `npm run format`       | Format owned source and configuration, including Svelte markup, scripts, and styles. |
| `npm run format:check` | Check formatting without writing files.                                              |
| `npm run lint`         | Run Oxlint; any warning or error fails the command.                                  |
| `npm run lint:fix`     | Apply safe Oxlint fixes and report remaining diagnostics.                            |
| `npm run check`        | Run TypeScript and Svelte compiler/accessibility diagnostics.                        |
| `npm run validate`     | Check formatting, lint, types/Svelte diagnostics, and unit/SSR tests.                |
| `npm run build`        | Build only the component library in `dist/`.                                         |
| `npm run package`      | Generate distributable Svelte sources and declarations.                              |

Oxfmt owns whitespace and formatting; Oxlint owns supported correctness rules. `svelte-check` remains necessary for Svelte-specific diagnostics. Type-aware Oxlint rules are not enabled; TypeScript checks remain part of `npm run check`.

## Formatting policy

`.oxfmtrc.json` enables Svelte support explicitly and sets two-space indentation, a 100-column print width, single quotes, semicolons, trailing commas, and LF endings. `.editorconfig` shares the basic whitespace policy with other editors. Imports are not reordered automatically.

Generated build output, the generated component catalog, bundled icon data, upstream reference snapshots, lockfiles, and third-party notices/licenses are excluded from formatting. Generated icon data is also excluded from linting. Rebuild generated outputs using their corresponding scripts rather than editing them manually.

A few inline lint exceptions preserve intentional behavior: Svelte dependency tracking, an escaped closing script tag in a documentation example, and control-character stripping in URL sanitization. Keep exceptions narrow and explain why they exist.

## WordPress admin CSS stress test

The documentation app always loads the pinned, unmodified WordPress 7.1.5 core admin bundle and common screen dependencies, including Dashicons and referenced assets, across the **whole document**. It adds the real WordPress body classes and keeps the `#wpcontent > #wpbody > #wpbody-content` hierarchy. Properties, portals, and code panels are intentionally exposed to selector conflicts too. There is no simulation toggle; the environment remains active across every documentation route. Loading errors are reported to the console. It does not require CSS `@scope`.

This broad stylesheet union is not identical to any one WordPress screen. Plugin styles, admin JavaScript, alternate color schemes, and block-editor iframe styles are not included. See `src/docs/wordpress-admin/README.md` and the public fixture manifest for exact coverage and a reproducible build command.

## Documentation URLs

Docs use pathname routes such as `/button`, `/combobox`, and `/getting-started`, with client-side navigation and browser Back/Forward support. Legacy `/#button` links redirect to `/button`; section anchors remain hashes. Vite serves direct routes during development. Production hosting must serve `index.html` for unknown application paths while preserving real assets (for example, nginx `try_files $uri $uri/ /index.html`). The build includes a `_redirects` SPA fallback for compatible hosts. This routing belongs to the documentation app, not consuming WordPress plugins.

## Deploy documentation to Vercel

1. Push this repository to your Git provider and import it as a new Vercel project.
2. Set **Root Directory** to this repository's root (the folder containing package.json and vercel.json).
3. Use these settings, already declared in vercel.json:
   - **Framework Preset:** Vite
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build:docs`
   - **Output Directory:** `build`
4. Choose a current Node.js LTS version compatible with the project's Vite dependencies (Node 22.12+ or newer supported LTS). No environment variables or WordPress server are required for the docs.
5. Deploy. Verify `/getting-started`, `/button`, and `/data-table` by opening each directly and refreshing it. Check that WordPress admin CSS, Dashicons, and code-highlight chunks load without 404 errors.

The component-only default `npm run build` does not change Vercel deployment: `vercel.json` explicitly runs `npm run build:docs`. If an existing project's dashboard overrides its Build Command or Output Directory, remove those overrides or set them to `npm run build:docs` and `build`. Do not deploy `dist/`, which contains the npm component library rather than a website.

The Vercel SPA rewrite sends documentation routes to index.html; Vercel serves matching static assets normally. `public/` is copied into the build, including the pinned WordPress compatibility fixture. Vercel does not use the Netlify-style public/_redirects file; vercel.json supplies its fallback.

To verify locally: `npm run build:docs`, then `npx vite preview --outDir build`. `npm run package` produces the npm library in dist and is not the documentation deployment command. Deploying the docs does not publish the npm package. Deploy at the domain root with the default Vite base; subpath hosting requires a matching Vite base and rewrite configuration.

`npm run build:docs` explicitly builds the documentation application into `build/`. The default `npm run build` and `npm run package` copy only `src/lib` into the library distribution. Docs sources, examples, public WordPress fixtures, and docs fonts/icons are excluded from the npm tarball. Svelte components are distributed as preprocessed Svelte sources with compiled scoped CSS and declarations, for the consuming Svelte app to compile.

## Scoped CSS class prefix

This repository configures Svelte's `compilerOptions.cssHash` to generate `wfy-*` scoped classes instead of `svelte-*`, keeping markup and stylesheet hashes synchronized. This does not rename Svelte runtime markers or third-party CSS classes.

The npm library ships Svelte sources, so the consuming WordPress application's compiler determines the final scoped class names. To use the same prefix there, add this to its `svelte.config.js` (merge with existing options):

```js
export default {
  compilerOptions: {
    cssHash: ({ hash, css, filename }) => `wfy-${hash(filename ?? css)}`,
  },
};
```

Use the same configuration for server/client compilation. Do not rewrite generated class names in CSS alone. These hash classes are compiler internals, not a public styling API.
