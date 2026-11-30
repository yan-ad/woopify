# Polaris parity status

## Current verdict: not 100% equivalent

The local Svelte implementations are not certified pixel-identical or behaviorally equivalent to Shopify's CDN. Passing unit tests is not evidence of visual equivalence.

The audit accounts for all 50 catalog entries. There are saved default-state reference screenshots for 49; URLField's catalog source returns no usable reference. Avatar image loading failed in the captured reference and is unknown, not a pass.

## Implemented corrections

- Reference typography in the documentation previews via Shopify's public ShopifyInter stylesheet; the library retains fallback fonts and does not bundle the font.
- Button and group typography, compact chips and badges, progress height, Banner and DropZone structure.
- Shared 30px fields/selects, checkbox shape, calendar spacing, saturation/brightness ColorPicker anatomy.
- Static Image sizing/aspect ratio bug; media sizes, icon drawing footprint and Thumbnail contain behavior.
- Table, Section, Page, lists, Grid and Stack default geometry.
- Modal, Popover and Tooltip surface tokens, and aligned overlay preview trigger labels.
- Removed duplicate Tailwind Vite processing from the Vitest config; Svelte's existing style preprocessor remains authoritative.

## Verification

- `npm run validate`: 54 client/SSR tests pass; formatting, lint and Svelte diagnostics clean.
- Production build and distributable packaging pass; documentation bundle-size advisory remains.
- An earlier saved-reference default-state pass measured zero changed pixels for Button, Link, Box, Stack, Heading, Number, Paragraph and Text. These are bounded fixture observations, not all-state certificates.
- Later targeted live comparisons with integer-aligned raw captures still measured nonzero differences: ButtonGroup about 3.6%, Tooltip about 5.8%, ColorPicker about 34.9%, Thumbnail about 30.9%. Exact changed-pixel ratios are sensitive to rasterization and are not perceptual scores.
- Summary records can have different capture times/methods. Read each entry's provenance; legacy padded comparisons must not be pooled with raw aligned comparisons as a single parity score.

## Outstanding work

- ColorPicker gradient, slider and cursor rendering/state parity.
- Thumbnail/media rasterization and Avatar loaded-image behavior.
- Table column distribution, despite matched overall default height.
- Current CDN icon glyphs versus bundled Polaris Icons 9.3.1 assets.
- Overlay open-state placement, backdrop, lifecycle and visual comparison.
- Every enum/boolean combination, interactive state, responsive width, RTL, forced colors and browser matrix.
- Immutable CDN build/content identity: the observed `polaris-2.0.js` URL is moving, not a pinned byte identity.

## Reproduce

Start the documentation server, then run `npm run audit:polaris`. Use `AUDIT_FILTER=button-group,tooltip` to refresh selected references. Use `AUDIT_LOCAL_ONLY=1` to compare local output with saved evidence; old references without integer-alignment provenance remain unknown. Saved PNGs and full anatomy are under `.playwright/polaris-audit/`; compact summary is `docs/polaris-visual-audit.json`.
