# Third-party notices

Woopify is an independent implementation. It is not affiliated with or endorsed by Shopify. Shopify and Polaris are trademarks of Shopify Inc. No official compatibility or visual-parity certification is claimed.

## Polaris icons

The bundled SVG icons originate from `@shopify/polaris-icons` 9.3.1, copyright Shopify Inc., under the Shopify Design System License. This license is separate from the MIT license covering original Woopify code. Its complete terms are included at `components/content/POLARIS-ICONS-LICENSE.md` in the package (source: `src/lib/components/content/POLARIS-ICONS-LICENSE.md`). Review those terms before using or redistributing the icons, particularly outside Shopify-related integrations.

## Reference documentation

Markdown snapshots under `docs/reference` are retrieved from https://shopify.dev/docs/api/app-home/latest, documenting App Home Polaris v2.0, on 2026-11-30. They are upstream reference material, not original MIT-licensed Woopify documentation. Original source URLs remain in the snapshots. The generated playground catalog excerpts these references for local API comparison. Shopify retains its rights in that material.

## Tailwind CSS

Component styles are compiled with Tailwind CSS, MIT license, copyright Tailwind Labs Inc. Generated output retains Tailwind's license banner.

## Inter font (documentation app)

The documentation app self-hosts Inter from `@fontsource-variable/inter` 5.3.0, copyright 2016 The Inter Project Authors (https://github.com/rsms/inter), under the SIL Open Font License 1.1. Its full license is included in `public/fonts/Inter-OFL.txt` and copied into built documentation assets. The component package uses Inter-first fallback stacks but does not automatically load or bundle font files. ShopifyInter is not loaded by the app or included in the distributable components. Historical reference/audit records may still mention fonts observed on Shopify's website.

## Documentation syntax highlighting and code font

Shiki 4.6.0 is used by the documentation app under the MIT License (https://github.com/shikijs/shiki).
JetBrains Mono is self-hosted from `@fontsource-variable/jetbrains-mono` 5.3.0 under the SIL Open Font License 1.1; the full font license is shipped at `public/fonts/JetBrainsMono-OFL.txt`. Neither is bundled into the Woopify component library.

## WordPress admin CSS simulation (documentation only)

The always-on documentation compatibility environment includes unmodified WordPress 7.1.5 admin CSS, core screen dependencies, fonts, and referenced image assets, licensed GPL-2.0-or-later. See `src/docs/wordpress-admin/README.md` for source URLs and transformations, and `public/WordPress-license.txt` for the license. This CSS is not distributed in the Woopify component package.
