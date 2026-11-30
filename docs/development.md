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
| `npm run build`        | Build the documentation application.                                                 |
| `npm run package`      | Generate distributable Svelte sources and declarations.                              |

Oxfmt owns whitespace and formatting; Oxlint owns supported correctness rules. `svelte-check` remains necessary for Svelte-specific diagnostics. Type-aware Oxlint rules are not enabled; TypeScript checks remain part of `npm run check`.

## Formatting policy

`.oxfmtrc.json` enables Svelte support explicitly and sets two-space indentation, a 100-column print width, single quotes, semicolons, trailing commas, and LF endings. `.editorconfig` shares the basic whitespace policy with other editors. Imports are not reordered automatically.

Generated build output, the generated component catalog, bundled icon data, upstream reference snapshots, lockfiles, and third-party notices/licenses are excluded from formatting. Generated icon data is also excluded from linting. Rebuild generated outputs using their corresponding scripts rather than editing them manually.

A few inline lint exceptions preserve intentional behavior: Svelte dependency tracking, an escaped closing script tag in a documentation example, and control-character stripping in URL sanitization. Keep exceptions narrow and explain why they exist.
