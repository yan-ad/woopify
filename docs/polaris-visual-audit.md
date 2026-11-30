# Polaris baseline visual audit

Run with the local playground already serving at `http://localhost:5173`:

```sh
node scripts/audit-polaris.mjs
# Retry failed/missing captures while preserving completed captures:
AUDIT_RESUME=1 node scripts/audit-polaris.mjs
```

Environment overrides: `PLAYGROUND_BASE_URL`, `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, and `AUDIT_CONCURRENCY` (1–4). Default browser is system Google Chrome on macOS. No library files or package scripts are changed.

## Outputs

- `docs/polaris-visual-audit.json`: all 50 catalog outcomes, pixel measurements, differing computed-style property inventory, CDN response evidence, loaded font faces, and artifact links.
- `.playwright/polaris-audit/{slug}.json`: full light/open-shadow DOM computed styles and pseudo styles, rectangles, image health, script URLs, stylesheet URLs, font faces, resource timing, and CDN response metadata.
- `.playwright/polaris-audit/{slug}-reference.png` and `{slug}-local.png`: native browser PNG captures.

The initial pass and retries completed 49 screenshot pairs. URLField has no live iframe `#subject` and is explicitly unavailable. Avatar has a failed image and therefore an **unknown** comparison status (a raw pixel measurement is retained for diagnostics). The remaining 48 pairs have exact RGBA pixel metrics, not claims of perceptual equivalence.

The live first iframe containing `#subject` is authoritative. `#preview-container` can have `display: contents`, so capture falls back to the visible `#subject`. Closed overlays with no visible subject box use the visible container trigger. Reference width is applied to the local `.playground-view .preview`; heights stay natural to expose layout differences. Both roots have white backgrounds and zero padding; animations are paused and screenshot animations disabled. Different dimensions are padded to a common white canvas with integer center alignment before comparing pixels. A changed-pixel ratio is the fraction with any unequal RGBA channel, at threshold zero.

Observed baseline CDN script: `https://cdn.shopify.com/shopifycloud/polaris-2.0.js`. Loaded reference face: `ShopifyInter`, variable weight 100–900. Observed font resource: `https://cdn.shopify.com/static/fonts/shopifyinter/v0/ShopifyInterVariable-latin-1782792282432.woff2`. Per-component JSON preserves exact observed resource URLs and available response validators. The script path is a moving version label, **not** proof of an immutable build. Parent documentation font resources can also occur in the page-wide network inventory; frame-specific `fonts` and `resources` distinguish the selected reference frame.

These are baseline-state comparisons only. Style distributions inventory every property difference across different DOM architectures; they do not claim one-to-one semantic element matching. Read per-node paths to inspect anatomy. Closed shadow roots, every interactive state, and every prop permutation are outside this capture. No captured HTML or JavaScript is replayed; the pixel comparison evaluates only trusted tooling in a blank browser page.
