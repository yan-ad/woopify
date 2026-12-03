# AppRoot

With WordPress integration enabled (the default), AppRoot automatically removes margins from its nearest `.wrap` ancestor, including wrappers such as `wrap kj-wrap kiriof-workspace-shell`. No extra class is needed. Original inline margins are restored when the last AppRoot sharing that wrapper unmounts. Padding and unrelated WordPress wrappers are unchanged; `wordpress={false}` opts out.

Use one AppRoot around a plugin's page content. It renders a compact white app header with branding, optional back navigation, breadcrumb navigation, actions, and an overflow menu, using Woopify controls.

```svelte
<script lang="ts">
  import { AppRoot, Button, TextField } from '@yan-ad/woopify';
</script>

<AppRoot
  title="Account Configuration"
  backHref="#settings"
  breadcrumbs={[{ label: 'Settings', href: '#settings' }]}
>
  {#snippet actions()}
    <Button onclick={() => location.reload()}>Refresh</Button>
  {/snippet}
  {#snippet moreActions()}
    <Button href="#help">Help</Button>
  {/snippet}
  <TextField label="Account name" />
</AppRoot>
```

Props: `title` (default Dashboard), `titleHref`, `logo`, `brand` snippet (takes precedence over logo), `breadcrumbs: {label, href}[]`, `backHref`, `backLabel`, `onback`, `actions` snippet, `moreActions` snippet, `moreActionsLabel`, `wordpress` (default true), `id`, and `children`. No class/style overrides. Without a supplied brand or logo, the bundled apps icon is used; the example's company logo is not bundled. The overflow button appears when `moreActions` is supplied.

When mounted inside `#wpcontent`, AppRoot removes that ancestor's left/right padding and makes its content background white. It also clears WordPress's bottom content spacer. Header and content maintain their own padding. A reference-counted removable stylesheet restores the original cascade when the last AppRoot unmounts, without overwriting inline styles. `wordpress={false}` disables the integration. No browser DOM changes run during SSR. AppRoot does not remove the WordPress toolbar or sidebar, inject a main landmark, or modify body background outside its content area.

## Client-side WordPress page navigation

Provide the WordPress page IDs owned by your Svelte app and delegate rendering to your router:

```svelte
<AppRoot
  title="Request pickup"
  backHref="kiriminaja-setting"
  navigationPages={['kiriminaja-setting', 'kiriminaja-request-pickup']}
  onnavigate={(page, url) => {
    // Your app/router must render this page and update its URL.
    navigate(url.pathname + url.search + url.hash);
  }}
>
  <!-- Current route content -->
</AppRoot>
```

`navigate` above is your router function, not a Svelte built-in. With SvelteKit, import `goto` from `$app/navigation` and use that instead if your application is deployed as a SvelteKit router. For a state-based WordPress plugin router, update your route state and History API together in this callback; a history update alone does not render a new Svelte page.

Bare `backHref`, breadcrumb href, and `titleHref` page slugs are normalized to `admin.php?page=...`. Matching same-origin `admin.php` links are intercepted throughout the document, including WordPress sidebar links outside the AppRoot mount point. Document-wide links only handle IDs in `navigationPages`; same-origin links explicitly provided inside the App Header also use `onnavigate` (the first argument is the WordPress page ID or pathname for clean URLs). external sites, unrelated admin screens, downloads, modified clicks, and other browsing targets retain normal browser behavior. Add `data-native-navigation` to an anchor to opt out. Existing prevented clicks (including Save Bar guards) are respected. No native links are intercepted unless `onnavigate` is supplied. The handler is removed on unmount.

## Logo and overflow menu

```svelte
<AppRoot
  title="Account Configuration"
  logo="/wp-content/plugins/my-plugin/assets/logo.svg"
  menuItems={[
    { label: 'Manage app', icon: 'apps', onClick: () => manageApp() },
    { label: 'Unpin from your navigation', icon: 'pin', onClick: () => unpinApp() },
    { label: 'Uninstall', icon: 'delete', tone: 'critical', onClick: () => confirmUninstall() },
  ]}
>
  <!-- App content -->
</AppRoot>
```

`logo` renders a 20px image with subtly rounded corners next to the breadcrumbs. `brand` can replace it with a custom snippet. `menuItems` supports `label`, `icon`, `href`, `disabled`, `tone` (`auto` or `critical`), and `onClick`. Items render using Woopify Buttons in a right-aligned dropdown. The `moreActions` snippet takes precedence over `menuItems` for fully custom content. Management/unpin/uninstall are developer callbacks, not built-in WordPress mutations; confirm destructive actions in your application.

## Automatic WordPress primary color

By default, `primaryColor="auto"` reads the first opaque background from the active WordPress menu selectors (`#adminmenu li.wp-has-current-submenu a.wp-has-current-submenu`, `#adminmenu li.current a.menu-top`, or the active submenu head). AppRoot derives its primary fill, foreground, hover, and pressed tokens using Woopify's contrast calculation. The rendered fill may be darkened slightly for readable text. Tokens are scoped to the app; WordPress itself is unchanged. Menu and stylesheet changes are observed. Missing/transparent menu colors retain inherited defaults.

Pass `primaryColor="#6750a4"` to override the automatic color. With `wordpress={false}`, automatic detection is disabled but explicit colors still work.

## Page-owned header content

Place `Page` inside AppRoot. Its `heading`, `breadcrumbActions`, `secondaryActions`, and `primaryAction` snippets are registered with the nearest AppRoot and rendered in its sticky title bar. They update reactively and unregister on Page teardown. Standalone Page retains its own header. Nested Pages do not replace the parent page's AppRoot header and also suppress their own visible headers while inside AppRoot. Ordinary wrapper components do not break this context. Keep the page heading/actions in Page props/snippets rather than duplicating them as manual headings or toolbars in children; arbitrary child markup is not parsed or moved.

```svelte
<script lang="ts">
  import { AppRoot, Page, Button } from '@yan-ad/woopify';
</script>

<AppRoot logo="/assets/logo.svg">
  <Page heading="Account Configuration" inlineSize="large">
    {#snippet breadcrumbActions()}<Button href="#settings">Settings</Button>{/snippet}
    {#snippet secondaryActions()}<Button onclick={() => location.reload()}>Refresh</Button
      >{/snippet}
    {#snippet primaryAction()}<Button variant="primary">Save</Button>{/snippet}
    <!-- Page content -->
  </Page>
</AppRoot>
```

Use camelCase snippet names in Svelte (`breadcrumbActions`, `primaryAction`, `secondaryActions`), equivalent to the named web-component slots. Under AppRoot, Page avoids duplicating header actions and retains a visually hidden semantic h1 for its heading.

## Clickable home logo

The brand/logo is a real home link followed by a decorative `/` separator. `homeHref` sets its destination (bare WordPress page slugs are normalized to `admin.php?page=…`); `homeLabel` defaults to `Home`. The default destination is the first `navigationPages` entry, then the initial WordPress `page` URL when available, otherwise `/`. Set `homeHref` explicitly when your router has a different default page.

```svelte
<AppRoot
  logo="/assets/logo.svg"
  homeHref="my-plugin-dashboard"
  homeLabel="Plugin home"
  title="Transactions"
>
  <!-- content -->
</AppRoot>
```

No back chevron is added automatically. Existing explicit `backHref`/`onback` props remain opt-in. Keep a custom `brand` snippet decorative (do not nest another interactive link inside the home link).

Breadcrumb links have no hover underline. The active page is non-clickable text with `aria-current="page"` (the legacy `titleHref` prop no longer turns the active label into a link). Ancestor breadcrumb links remain navigable. Page-title changes swap the whole label: the old label exits upward and the new label enters from below. New nested `/` separators enter from the left; existing separators remain still. Initial rendering and reduced-motion preferences disable movement.

Page respects `inlineSize` both inside and outside AppRoot: `small` is centered with a 720px maximum, `base` is centered with a 1200px maximum, and `large` fills the available width. Page shrinks to fit narrower containers. The App Header remains full-width regardless of Page sizing. AppRoot owns the outer content gutters (1rem inline, 0.5rem block); Page does not add another horizontal gutter.

Header home/breadcrumb links use the supplied `onnavigate` callback for same-origin navigation. Return your router's navigation Promise and update route state without remounting the AppRoot. AppRoot does not install a Svelte router or infer how your app renders routes; without `onnavigate`, links remain native. SaveBar guards, new-tab/modifier clicks, external origins and `data-native-navigation` are respected.

## WordPress admin notices

With WordPress integration enabled, `hideAdminNotices` defaults to `true`. Standard WordPress notices (`.notice`, `.update-nag`, `.updated`, `.error`) outside AppRoot in the admin content area are hidden, including notices inserted later. AppRoot's own content and Banner components are unaffected. Set `hideAdminNotices={false}` to retain native notices. Notices are not deleted or dismissed; the style is removed when AppRoot unmounts. This includes update/security notices: review updates on the WordPress Dashboard and keep WordPress/plugins maintained.
