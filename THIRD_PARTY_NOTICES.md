# Third-party notices

Woopify is an independent implementation. It is not affiliated with or endorsed by Shopify. Shopify and Polaris are trademarks of Shopify Inc. No official compatibility or visual-parity certification is claimed.

## Lucide icons (documentation app only)

The documentation app supplies its own icon map from `@lucide/svelte` 1.85.0 under ISC, copyright Lucide Icons and Contributors. The component package has no Lucide/Tabler/Polaris dependency, icon inventory, or provider artwork. Applications choose their provider and are responsible for its license. The docs' Lucide license is available at `public/fonts/Lucide-ISC.txt`.

## Reference documentation

Markdown snapshots under `docs/reference` are retrieved from https://shopify.dev/docs/api/app-home/latest, documenting App Home Polaris v2.0, on 2026-11-30. They are upstream reference material, not original MIT-licensed Woopify documentation. Original source URLs remain in the snapshots. The generated playground catalog excerpts these references for local API comparison. Shopify retains its rights in that material.

## Tailwind CSS

Component styles are compiled with Tailwind CSS, MIT license, copyright Tailwind Labs Inc. Generated output retains Tailwind's license banner.

## Inter font (documentation app)

The documentation app self-hosts Inter from `@fontsource-variable/inter` 5.3.0, copyright 2016 The Inter Project Authors (https://github.com/rsms/inter), under the SIL Open Font License 1.1. Its full license is included in `public/fonts/Inter-OFL.txt` and copied into built documentation assets. The component package uses configurable font tokens with system-font defaults and contains no font files or font-provider imports. ShopifyInter is not loaded by the app or included in the distributable components. Historical reference/audit records may still mention fonts observed on Shopify's website.

## Documentation syntax highlighting and code font

Shiki 4.6.0 is used by the documentation app under the MIT License (https://github.com/shikijs/shiki).
JetBrains Mono is self-hosted from `@fontsource-variable/jetbrains-mono` 5.3.0 under the SIL Open Font License 1.1; the full font license is shipped at `public/fonts/JetBrainsMono-OFL.txt`. Neither is bundled into the Woopify component library.

## WordPress admin CSS simulation (documentation only)

The always-on documentation compatibility environment includes unmodified WordPress 7.1.5 admin CSS, core screen dependencies, fonts, and referenced image assets, licensed GPL-2.0-or-later. See `src/docs/wordpress-admin/README.md` for source URLs and transformations, and `public/WordPress-license.txt` for the license. This CSS is not distributed in the Woopify component package.

## TanStack Table

DataTable uses `@tanstack/table-core` 8.21.3 under the MIT License. Source and license: https://github.com/TanStack/table/tree/v8.21.3. TanStack Query is not bundled; applications can connect their query layer through controlled server-mode props.

## Material 3 loading indicator

Spinner uses `@alerix/m3-loading-indicator` 1.0.5 through its Svelte entrypoint, under Apache-2.0. Source: https://github.com/Aler1x/m3-loading-indicator. The dependency includes its LICENSE and NOTICE; it adds no font or icon-provider assets.
