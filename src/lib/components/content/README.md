# Content components

Import each `.svelte` file directly. No component forwards arbitrary DOM props, `class`, or `style`.

## Icon assets and license

`icon-data.ts` contains all 534 SVG assets shipped by the installed `@shopify/polaris-icons@9.3.1`, keyed by kebab-case names (for example `arrow-down`, `check-circle`). It is generated from the package's `dist/svg/*.svg` files, not from hand-drawn replacements. Only these trusted package strings are ever rendered as SVG; arbitrary user SVG is not accepted. Unknown names render an empty decorative icon box.

The SVGs are © Shopify Inc. and remain subject to the separate **Shopify Design System License** in `node_modules/@shopify/polaris-icons/LICENSE.md`. They are not relicensed under this library's MIT license. The package's license and attribution must accompany distribution. The full Shopify App Home icon catalog is newer than the installed asset package: names absent from version 9.3.1 are not substituted.

`interestFor` on Text/Icon currently preserves a `data-interest-for` integration hook; it does not itself implement tooltip activation.
