# Component parity status

## Current milestone: 100% of the agreed component scope complete

As of December 1, 2026, the project considers its **current component-parity scope complete**. This is a project scope-completion milestone, not a numerical result from an exhaustive visual or behavioral equivalence audit.

### Included in this milestone

- Implementations and documentation for all 50 App Home reference components.
- Woopify Combobox, including async loading and configurable translation strings.
- Live simulators, editable properties, named examples, complete Svelte snippets, and syntax highlighting.
- Custom form controls, menus, overlays, tables, layout primitives, media, and feedback components.
- WordPress core CSS compatibility work, with the admin environment always enabled in documentation.
- AppRoot + Page integration, active-admin-menu theme detection, SaveBar, and useToast.

The 85% Shopify-like experience ambition in the README is a broader product-experience goal for WordPress. It is separate from completion of this finite component scope.

## Deliberate differences and boundaries

- Native Svelte 5 props, snippets, callbacks, and bindings replace the upstream web-component API.
- Inter replaces ShopifyInter. Lucide replaces Polaris icons; compatibility aliases preserve existing string names, but glyph artwork intentionally differs.
- Select supports custom single/multiple selection; Combobox supports async options. These are local extensions, not assertions about the upstream API.
- App utilities are local WordPress/Svelte implementations, not authenticated Shopify host services. Shopify authentication and backend integrations remain outside scope.
- Layout responsive expressions support the documented single width comparison and fallback, not arbitrary multi-branch expressions.
- Money values remain numeric strings; localized grouping and decimal-input parsing are not part of this milestone.
- Scoped component styling protects against tested WordPress core conflicts; it is not Shadow DOM isolation or a guarantee against every plugin stylesheet.

## Verification

Use `npm run validate`, `npm run build:docs`, and `npm run build` to verify formatting, lint, types, client/SSR tests, documentation compilation, and distribution packaging. Targeted browser checks cover the interactions and WordPress compatibility fixes recorded during development.

Completion does **not** imply official Shopify endorsement, a certified drop-in replacement, exhaustive browser/assistive-technology certification, or verified 100% pixel equality across every state. Future regressions or upstream changes can require further work without changing the historical milestone.

## Historical visual evidence

[The baseline visual audit](polaris-visual-audit.md) and its JSON measurements predate many current corrections. Their recorded differences remain historical evidence and have not been rewritten as passes. A fresh all-component/all-state comparison would be needed to claim a current measured visual-equivalence percentage.

To refresh selected evidence with the documentation server running:

```sh
npm run audit:polaris
AUDIT_FILTER=button-group,tooltip npm run audit:polaris
AUDIT_LOCAL_ONLY=1 npm run audit:polaris
```

Read each capture's provenance and limitations; a moving Shopify CDN URL is not a pinned reference build identity.
