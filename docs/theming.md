# Theme and app stylesheet

Import the public stylesheet once in the consuming app. Its default primary color is the existing `#101010`; disabled, critical and validation colors are not changed by the primary theme.

## Tailwind CSS v4

```css
/* assets/app.css */
@import 'tailwindcss';
@import '@yan-ad/woopify/woopify.css';

:root {
  --woopify-primary: #008060;
}
```

The second import exposes namespaced Tailwind utilities such as `bg-woopify-primary`, `text-woopify-primary-foreground`, and `rounded-woopify-control`. It does not replace Tailwind's own palette, reset the WordPress admin, or import Tailwind on your behalf.

## Without Tailwind

```ts
import '@yan-ad/woopify/woopify.css';
```

The stylesheet's standard CSS tokens and `.woopify-app` styles work without Tailwind. Browsers ignore the optional `@theme` block; reusable Svelte components continue to supply their compiled scoped CSS. No global element reset is included.

```svelte
<div class="woopify-app">
  <!-- Your WordPress plugin UI -->
</div>
```

The stylesheet centralizes shared app/theme styles. Component geometry remains scoped inside the Svelte components; this is not a standalone CSS-only replacement for the component library.

## Primary theme tokens

| Token                          | Default                    | Purpose                                                                           |
| ------------------------------ | -------------------------- | --------------------------------------------------------------------------------- |
| `--woopify-primary`            | `#101010`                  | Primary buttons and selected switches, checkboxes, and radios.                    |
| `--woopify-primary-foreground` | White / automatic contrast | Button labels, switch thumbs, checkmarks, and radio dots.                         |
| `--woopify-primary-hover`      | `#0a0a0a`                  | Primary-button hover color. Derived from primary when `color-mix()` is supported. |
| `--woopify-primary-pressed`    | `#0a0a0a`                  | Primary-button pressed color.                                                     |

Modern browsers derive the foreground with `contrast-color()`, with a relative-color luminance fallback. For older browsers or scoped overrides, set the foreground explicitly to a contrasting black or white along with hover/pressed values:

```css
.shipping-plugin {
  --woopify-primary: #008060;
  --woopify-primary-foreground: #ffffff;
  --woopify-primary-hover: #00503c;
  --woopify-primary-pressed: #00503c;
}
```

Root aliases are resolved where they are declared; scoped themes should set all four tokens on their container rather than relying on derived root values. Changing CSS variables cannot guarantee sufficient control/background contrast for every brand color: check your chosen color against adjacent surfaces and keyboard focus indicators as well as label contrast.

Other app tokens: `--woopify-background`, `--woopify-surface`, `--woopify-text`, `--woopify-font-family`, and `--woopify-control-radius`. These are shared app/Tailwind utilities; existing component geometry is intentionally unchanged unless it consumes that token.

## Live docs theme picker

Open **Theme color** at the bottom of the documentation sidebar. The control uses Woopify's own ColorField and custom ColorPicker, updates the document theme immediately, and previews a primary Button, Switch, Checkbox, and Radio. Light backgrounds receive black foregrounds; saturated mid/dark backgrounds prefer white. If white needs additional contrast, the preview deepens the rendered fill until it meets 4.5:1 and shows the adjusted shade. The selected input value remains unchanged. **Reset theme** removes runtime overrides and restores CSS defaults. The customization is not persisted or shipped as a library-global side effect.

Critical and invalid states stay red, while disabled controls retain their muted colors. Default rendering remains usable even if you omit the theme stylesheet because each component has local fallback values. Intentional `--woopify-*` variables survive package compilation; unrelated Tailwind implementation variables remain frozen.
