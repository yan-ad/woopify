# WordPress admin compatibility fixture

The documentation app always loads **unmodified, unscoped WordPress 7.1.5 core CSS** from `public/wordpress-admin/7.1.5/admin.css`, with `wp-admin wp-core-ui js admin-color-fresh` body classes. Unlike the old scoped subset, selectors apply across the whole document, including Properties, portals, and documentation. This is intentional: the fixture tests CSS conflicts, not a WordPress-like theme.

## Coverage

The release's own `wp-admin/css/wp-admin.css` imports common, forms, admin-menu, dashboard, list-tables, edit, revisions, media, themes, about, nav-menus, widgets, site-icon, l10n, and site-health CSS. The fixture additionally loads Dashicons, buttons, admin-bar, auth-check, classic editor, media views, pointers, jQuery UI dialog, Thickbox, color picker, image selection, MediaElement, and WordPress components styles. All relative imported CSS, fonts, and image assets are copied intact. `manifest.json` lists the exact files, entry stylesheets, release ZIP digest, and any unavailable assets.

WordPress does **not** enqueue all core CSS on every admin page. This is a broad union of common/admin-screen styles for stress testing, not a claim that every screen has this exact cascade. Login/install styles, alternate mutually exclusive admin color schemes, block-editor iframe/front-end styles, plugin/theme CSS, and WordPress JavaScript are not loaded. Testing an actual installation remains necessary.

The docs retain their own sidebar, so the duplicate WordPress `#wpcontent` left margin is neutralized. Main content uses `#wpcontent > #wpbody > #wpbody-content`. Loading status is tracked internally, and failures are reported in the console. The stylesheet is removed only when the documentation app unmounts; there is no UI toggle.

## Rebuild

```sh
curl -fL https://wordpress.org/wordpress-7.1.5.zip -o /tmp/wordpress-7.1.5.zip
python3 scripts/build-wordpress-fixture.py /tmp/wordpress-7.1.5.zip
```

Source: https://wordpress.org/wordpress-7.1.5.zip and https://github.com/WordPress/WordPress/tree/7.1.5. GPL-2.0-or-later; license at `public/WordPress-license.txt`. Fixture assets are docs-only, never part of the component package.
