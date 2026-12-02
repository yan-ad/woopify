# Primary-tone feedback

Badge and Banner accept `tone="primary"` to follow the active AppRoot primary color:

```svelte
<Badge tone="primary" icon="check">Connected</Badge>
<Banner tone="primary" heading="Account connected">Your account is ready to use.</Banner>
```

The primary tone uses a light tinted surface and darker derived text/icon colors for readability, including very light primary colors. Banner action backgrounds use the same theme. Existing info, success, warning and critical tones are unchanged. Choose semantic tones when conveying status or errors; primary is for brand emphasis.

## Badge and Banner utility palette

Badge and Banner also support `purple`, `violet`, `indigo`, `blue`, `cyan`, `teal`, `green`, `lime`, `yellow`, `orange`, `red`, `pink`, and `gray`. These utility tones use soft fills and dark text; they use matching background/text pairs in both components. Import `BadgeTone` or `BannerTone` for typed category-to-color mappings.

```svelte
<Badge tone="purple">Subscription</Badge>
<Badge tone="teal">Wholesale</Badge>
<Badge tone="pink">VIP</Badge>
```

Use utility colors for categories, and semantic tones (`success`, `warning`, `critical`) for status. Include meaningful text rather than communicating a category through color alone.

## Custom Banner icons

`icon` accepts an application-registered name or SVG-based Svelte component, just like Badge. Omit it to retain the automatic tone icon. Icons remain decorative; keep a meaningful heading/message. No icon provider is bundled.

```svelte
<Banner tone="purple" icon="package" heading="Delivery update">Your package is ready.</Banner>
```

For a component icon, pass `icon={Package}` after importing it from your application's icon library.
