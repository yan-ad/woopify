# Reference playground sync

Run `node scripts/sync-playgrounds.mjs` from any working directory after installing project dependencies and system Google Chrome. Then run `npx oxfmt --write scripts/sync-playgrounds.mjs docs/playground-sync.md src/docs/reference-playgrounds.json`. No browser download is needed.

## Coverage

- Capture: 2026-11-30T08:29:59.994Z; Chrome 158.0.8127.37; viewport 1440 × 1000, en-US, UTC, light mode.
- Every catalog source was navigated directly: **49/50 captured**, **1 failed**. No replacement URLs or inferred previews.
- At most four pages; DOMContentLoaded navigation (30s), then up to 15s for the first document-order iframe containing `#subject`; 55s overall page deadline. Pages and browser close in finally blocks.
- Redirected/different final URLs: none.

## Metadata

`src/docs/reference-playgrounds.json` is the canonical snapshot: schema version, UTC capture time, catalog SHA-256, browser/settings, summary, and entries in catalog order. Each entry records source/final URL, HTTP status, navigation redirect URL chain (including source/final), iframe count, capture status/failure and nullable playground.

A playground contains its observed parent/iframe identity; controls in zero-based DOM order with property, associated label, native tag/kind, ordered select/datalist options (label/value/selected/disabled), live value/checked, raw min/max/step attributes and disabled state; subject tag/outerHTML/sorted attributes/childrenHTML; and preview-container attributes/computed width/display/bounding width/layout type plus body layout. Missing scalar metadata is null; no options is an empty array. Non-checkbox/radio checked state is null.

## Failures

- **URLField** (`missing-iframe`): No iframe containing #subject observed within 15000ms after DOMContentLoaded. Source: https://shopify.dev/docs/api/app-home/latest/web-components/forms/urlfield; final: https://shopify.dev/docs/api/app-home/latest/web-components/forms/urlfield; HTTP: 404; iframes: 0.

## Scope and limitations

The live DOM was inspected before selecting controls: the preview iframe sits in a Stage div beside the properties aside within a PropPlayground div. Extraction ascends only to that nearest observed PropPlayground class prefix and reads native inputs/selects/textareas/buttons there; it never falls back to page-wide selectors or includes iframe-demo controls or description-trigger spans. Labels use native label association, then scoped aria-labelledby/aria-label/button text. Datalist options are retained, including large icon lists.

Only the first subject preview and its initial state are captured, after a 300ms state-message settling window. No interactions, exhaustive variants, screenshots, shadow DOM, event semantics, or proof of runtime upgrade/loading are included. The HTML is remote untrusted data, not code to execute. `layoutType: inline` denotes observed display:contents; otherwise layoutType is the actual CSS display value. A contents container can have computed width auto and bounding width zero; those measurements are preserved, not replaced with guessed widths. Missing preview containers stay null. Network/hydration delays or future DOM changes may yield honest failures; rerun to refresh. Stable key/catalog/DOM ordering is used, but timestamps, upstream markup and computed layout can change. A partial run writes failures and exits 1; launch/write errors are fatal.
