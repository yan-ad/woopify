# Polaris baseline visual audit

> Historical measurements from an earlier implementation, retained unchanged as audit evidence. They do not describe the current component-completion milestone or establish a current pixel-parity percentage. See [current parity status](polaris-parity-status.md).

Run with the local playground already serving at `http://localhost:5173`:

```sh
node scripts/audit-polaris.mjs
# Retry failed/missing captures while preserving completed captures:
AUDIT_RESUME=1 node scripts/audit-polaris.mjs
# Reinspect current local components against saved references, without visiting Shopify:
AUDIT_LOCAL_ONLY=1 node scripts/audit-polaris.mjs
```

Environment overrides: `PLAYGROUND_BASE_URL`, `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, and `AUDIT_CONCURRENCY` (1–4). Default browser is system Google Chrome on macOS. No library files or package scripts are changed.

Saved-reference mode requires both `.playwright/polaris-audit/{slug}.json` (reference inspection and bounding width) and `{slug}-reference.png`. It preserves reference inspection, CDN assets, network failures, response metadata and the raw reference PNG, then replaces local inspection and comparison results at the saved reference width. Missing saved evidence stays **unknown** and never falls back to a live reference fetch. `AUDIT_RESUME` is ignored in this mode so every local component is rechecked; the final summary is automatically formatted with the project's pinned oxfmt CLI.

## Outputs

- `docs/polaris-visual-audit.json`: all 50 catalog outcomes, pixel measurements, differing computed-style property inventory, CDN response evidence, loaded font faces, and artifact links.
- `.playwright/polaris-audit/{slug}.json`: full light/open-shadow DOM computed styles and pseudo styles, rectangles, image health, script URLs, stylesheet URLs, font faces, resource timing, and CDN response metadata.
- `.playwright/polaris-audit/{slug}-reference.png` and `{slug}-local.png`: native browser PNG captures.

The initial pass and retries completed 49 screenshot pairs. URLField has no live iframe `#subject` and is explicitly unavailable. Avatar has a failed image and therefore an **unknown** comparison status (a raw pixel measurement is retained for diagnostics). The remaining 48 pairs have exact RGBA pixel metrics, not claims of perceptual equivalence.

## Saved-reference rerun

The saved-reference rerun completed all 50 catalog outcomes: 49 local captures, 48 measured comparisons, Avatar's image-related unknown, and URLField's missing-reference unknown (no live fetch). All 49 reference PNG SHA-256 hashes remained unchanged. The run used `AUDIT_LOCAL_ONLY=1 AUDIT_CONCURRENCY=1 PLAYGROUND_BASE_URL=http://localhost:5174`; local preview readiness allows up to 23 seconds for hydration.

Eight measured baseline pairs had zero unequal pixels: Button, Link, Box, Stack, Heading, Number, Paragraph and Text. Of 48 measured pairs, 21 had equal dimensions; the unweighted mean changed-pixel ratio was 17.86%. Largest measured ratios were Tooltip (94.60%), Thumbnail (86.86%), ColorPicker (55.11%), ButtonGroup (47.77%) and Modal (47.17%). These are exact baseline pixel diagnostics, not proof of complete component or interaction parity; Avatar is excluded from measured rankings.

The live first iframe containing `#subject` is authoritative. `#preview-container` can have `display: contents`, so capture falls back to the visible `#subject`. Closed overlays with no visible subject box use the visible container trigger. Reference width is applied to the local `.playground-view .preview`; heights stay natural to expose layout differences. Both roots have white backgrounds and zero padding; animations are paused and screenshot animations disabled. Different dimensions are padded to a common white canvas with integer center alignment before comparing pixels. A changed-pixel ratio is the fraction with any unequal RGBA channel, at threshold zero.

Observed baseline CDN script: `https://cdn.shopify.com/shopifycloud/polaris-2.0.js`. Loaded reference face: `ShopifyInter`, variable weight 100–900. Observed font resource: `https://cdn.shopify.com/static/fonts/shopifyinter/v0/ShopifyInterVariable-latin-1782792282432.woff2`. Per-component JSON preserves exact observed resource URLs and available response validators. The script path is a moving version label, **not** proof of an immutable build. Parent documentation font resources can also occur in the page-wide network inventory; frame-specific `fonts` and `resources` distinguish the selected reference frame.

These are baseline-state comparisons only. Style distributions inventory every property difference across different DOM architectures; they do not claim one-to-one semantic element matching. Read per-node paths to inspect anatomy. Closed shadow roots, every interactive state, and every prop permutation are outside this capture. No captured HTML or JavaScript is replayed; the pixel comparison evaluates only trusted tooling in a blank browser page.
