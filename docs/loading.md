# Loading

`woopify.loading(boolean)` controls a shared, non-blocking app loading bar. No component setup or Shopify dependency is required.

```ts
import { woopify } from '@yan-ad/woopify';

woopify.loading(true);
try {
  await loadOrders();
} finally {
  woopify.loading(false);
}
```

The indicator inherits the first mounted AppRoot's primary color and positions itself below the WordPress admin toolbar. Without AppRoot it mounts in the document body. It does not change WordPress styles, intercept requests, disable controls, or change authentication/nonce handling.

- Calls set a boolean, not a reference count. Coordinate concurrent requests in your application.
- Repeated calls are safe; `false` removes the indicator and its listeners.
- Call `false` during application teardown as well as request completion.
- Calls during SSR are no-ops and do not retain request-specific state.
- Reduced motion shows a static loading bar.
- This is an ESM export; it does not automatically create `window.woopify`.

## Automatic AppRoot navigation

AppRoot automatically starts loading for its allowlisted `navigationPages` links and stops after `onnavigate` completes and Svelte renders. Return your router's Promise to include async route/data loading:

```svelte
<AppRoot
  navigationPages={['orders', 'settings']}
  onnavigate={async (page, url) => {
    await router.navigate(url.pathname + url.search);
  }}
>
  <!-- page content -->
</AppRoot>
```

Failed navigation and AppRoot teardown clear their loading ownership. Overlapping navigations keep the bar visible until all settle; manual `woopify.loading(true)` remains active independently until its matching `false`. SaveBar-blocked links, new-tab/modifier clicks, and unrelated pages do not start automatic loading. Programmatic router calls outside AppRoot's navigation callback must use the manual API. No global history monkey-patching is installed.
