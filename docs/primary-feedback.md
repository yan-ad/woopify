# Primary-tone feedback

Badge and Banner accept `tone="primary"` to follow the active AppRoot primary color:

```svelte
<Badge tone="primary" icon="check">Connected</Badge>
<Banner tone="primary" heading="Account connected">Your account is ready to use.</Banner>
```

The primary tone uses a light tinted surface and darker derived text/icon colors for readability, including very light primary colors. Banner action backgrounds use the same theme. Existing info, success, warning and critical tones are unchanged. Choose semantic tones when conveying status or errors; primary is for brand emphasis.

## Badge utility palette

Badge also supports `purple`, `violet`, `indigo`, `blue`, `cyan`, `teal`, `green`, `lime`, `yellow`, `orange`, `red`, `pink`, and `gray`. These utility tones use soft fills and dark text; they do not alter Banner or other components. Import `BadgeTone` for typed category-to-color mappings.

```svelte
<Badge tone="purple">Subscription</Badge>
<Badge tone="teal">Wholesale</Badge>
<Badge tone="pink">VIP</Badge>
```

Use utility colors for categories, and semantic tones (`success`, `warning`, `critical`) for status. Include meaningful text rather than communicating a category through color alone.
