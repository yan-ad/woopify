# External icons

Icon supports any SVG-based Svelte icon component through its default snippet. Custom content takes precedence over `type`; the library does not import or require the external icon package.

```svelte
<script lang="ts">
  import { Icon, Button } from '@yan-ad/woopify';
  import { Search, ArrowRight } from '@lucide/svelte';
</script>

<Icon accessibilityLabel="Search"><Search /></Icon>
<Icon size="small" color="subdued"><Search /></Icon>
<Button>Continue <Icon><ArrowRight /></Icon></Button>
```

Install your provider separately (for example `npm install @lucide/svelte`). Raw SVG snippets work too. Base icons retain the 20px wrapper and 16px SVG; small icons use a 16px wrapper and 12px SVG. Parent components can apply their existing contextual icon sizes. `tone`, `color`, accessible labeling, and tooltip connections work as before. External icons should use `currentColor` to inherit semantic colors; explicit provider colors are not overwritten. SVG stroke/fill attributes and viewBox are preserved, so stroke-based icons are not converted into filled glyphs. Avoid passing inline width/height styles when you want the library to control sizing.

Bundled Polaris icons remain available through `type`. External providers have their own licenses; wrapping an external icon does not change its license or remove the separate restrictions on bundled Polaris assets.

## Icon props and icon-only buttons

The `IconSource` type accepts either a bundled icon name or an SVG-based Svelte component. Button, Badge, field `icon` props, Select, and AppRoot menu-item icons accept this type.

```svelte
<script lang="ts">
  import { Button, Badge, TextField } from '@yan-ad/woopify';
  import { Search, Tag } from '@lucide/svelte';
</script>

<Button icon={Search}>Search products</Button>
<Button icon={Search} accessibilityLabel="Search products" />
<Badge icon={Tag}>Featured</Badge>
<TextField label="Product" icon={Search} />
```

An icon-only Button has no child content and must have an `accessibilityLabel`; using the `icon` prop preserves its compact geometry. Components with `graphic` snippets (Chip, ClickableChip, Section, and EmptyState) use `<Icon><LucideIcon /></Icon>` in that snippet. The documentation includes live Lucide examples on each component page with a developer-configurable icon/graphic API. Internal-only status/indicator icons are not new customization props.
