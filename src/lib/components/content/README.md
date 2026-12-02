# Content components

Icon is provider-agnostic. String names resolve through `configureIcons` or the nearest `IconProvider`; components/snippets work directly. No provider artwork or font files are shipped. Missing names render an empty decorative box. All providers retain 16px base and 12px small glyph sizing and their own stroke/fill attributes. See `docs/icons.md` for registration and font-token setup.
