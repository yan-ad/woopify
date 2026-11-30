# Local overlay contracts

`Modal` and `Popover` expose `showOverlay()`, `hideOverlay()`, and `toggleOverlay()` through `bind:this`, and support `bind:open`.

`Button`, `Link`, `Clickable`, and `ClickableChip` accept `commandFor` (the overlay DOM id) and `command` (`--show`, `--hide`, `--toggle`, or `--auto`, which shows). They dispatch a local `volaris-command` event with `{command, source}`; support does not depend on the browser's newer invoker-command API. Modal uses native `dialog.showModal()` and restores trigger focus on close. Popover uses native `popover="auto"`; coordinates are viewport-clamped, updated on scroll, window resize, and content resize, and anchored to the activating control or explicit `anchor` id. A non-native fallback supports outside-click and Escape dismissal.

`Tooltip` supports either a focusable control inside its `trigger` snippet, with tooltip content in `children` or `content`, or a standalone `id` targeted by `Button interestFor`. Trigger controls receive `aria-describedby`; hover, keyboard focus, Escape, and pointer movement into the tooltip are supported. Tooltip content should remain noninteractive. This explicit trigger snippet is a local Svelte convenience rather than a Shopify slot.

`Menu` intentionally renders ordinary buttons/links inside a popover, not ARIA menu/menuitem roles: use normal Tab navigation and Enter/Space activation. Put `Button` or `Link` components in its children. Its default trigger is included; with a custom `trigger` snippet, provide `id` and have that control use `commandFor={id}`. Choosing an action closes the popover.

Shopify's hyphenated slots map to camelCase Svelte snippets: `primary-action` → `primaryAction`, `secondary-actions` → `secondaryActions`.
