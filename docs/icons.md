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

String names passed through `type` resolve only through your application registry. No built-in icon provider or icon artwork is shipped. Unknown names render an empty icon box.

## Icon props and icon-only buttons

The `IconSource` type accepts either an application-registered alias or an SVG-based Svelte component. Button, Badge, field `icon` props, Select, and AppRoot menu-item icons accept this type.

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

## Register icons for internal controls

Internal controls request semantic names such as `chevron-down`, `check`, `x`, `view`, and `alert-circle`. Register the subset your app uses before mounting:

```ts
import { configureIcons } from '@yan-ad/woopify';
import { ChevronDown, ChevronsUpDown, Check, X, Eye, EyeOff, CircleAlert } from '@lucide/svelte';
configureIcons({
  'chevron-down': ChevronDown,
  select: ChevronsUpDown,
  check: Check,
  x: X,
  view: Eye,
  hide: EyeOff,
  'alert-circle': CircleAlert,
});
```

This replaces the global registry reactively; no fallback icon package is loaded. Add additional semantic names used by the controls you enable (e.g. `chevron-left`/`chevron-right` for pagination). The docs-only `src/docs/lucide-icons.ts` is an example map, not part of the tarball. Direct `icon={Search}` props and `<Icon><Search /></Icon>` need no registry.

For per-tree isolation, including SSR, use:

```svelte
<script lang="ts">
  import { IconProvider, Button } from '@yan-ad/woopify';
  import { Search } from '@lucide/svelte';
  const icons = { search: Search };
</script>

<IconProvider {icons}><Button icon="search">Search</Button></IconProvider>
```

Imperatively mounted utility viewports cannot inherit Svelte parent context. Register their semantic names with `configureIcons` before mounting the app, or pass custom component props where the API supports them. Prefer context providers for request-specific SSR configuration; avoid changing global configuration per server request.

## Fonts

Every component uses `var(--woopify-font-family, ui-sans-serif, system-ui, sans-serif)`. The package includes no @font-face rules or font files. Load fonts in your application and set the token on `:root` (also covers portaled feedback) or a subtree:

```css
:root {
  --woopify-font-family: 'Your App Font', system-ui, sans-serif;
}
```

The documentation app independently loads Inter and JetBrains Mono. These docs assets and Lucide dependencies are development-only and excluded from the npm tarball's component sources.
