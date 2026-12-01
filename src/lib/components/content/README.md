# Content components

Components accept semantic props, not arbitrary class/style overrides.

## Icons

`icon-data.ts` maps built-in string aliases to tree-shakeable Lucide Svelte components under ISC. The full license is in `LUCIDE-LICENSE.txt`. No Shopify icon SVGs are bundled. Existing names such as `view`, `delete`, and `catalog-product` remain compatibility aliases. Unknown names render an empty decorative box.

`IconSource` accepts a string alias or any SVG-based Svelte component. Custom snippets take precedence. All providers share the 16px base and 12px small glyph sizing. Stroke/fill attributes, currentColor, accessible labels and tooltip connections are preserved. See `docs/icons.md`.
