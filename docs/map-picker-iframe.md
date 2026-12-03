# Map Picker Iframe

A separate embed from the form MapPicker component. The parent can be a normal PHP, WooCommerce Settings, or frontend page. Svelte runs **inside** the iframe; no AppRoot, Svelte compiler, or Svelte runtime is required on the parent page.

## Standalone assets

Run `npm run build`, then copy the **entire** `node_modules/@yan-ad/woopify/dist/map-picker-iframe/` directory into your plugin's public assets (including `index.html`, `bridge.js`, and every `assets/` chunk). Do not enqueue the iframe's internal CSS in WordPress. Serve these files over HTTP(S), not `file:`.

```html
<!-- Place inside the WooCommerce settings form, not outside it. -->
<div id="warehouse-map"></div>
```

```js
import { mountMapPickerIframe } from './map-picker-iframe/bridge.js';

const picker = mountMapPickerIframe(document.getElementById('warehouse-map'), {
  src: new URL('./map-picker-iframe/index.html', import.meta.url).href,
  options: { provider: 'leaflet' },
  title: 'Warehouse location',
  name: 'warehouse_coordinates',
  required: true,
  height: 320,
  value: { lat: -6.2, lng: 106.816666 },
  onchange(point) {
    // Optional: sync existing WooCommerce latitude/longitude inputs here.
    console.log(point);
  },
  onerror(error) {
    console.error(error.message);
  },
});

picker.setValue({ lat: -6.9, lng: 107.6 });
picker.getValue(); // A copy of the latest selected coordinates.
// Replace map configuration without reloading the iframe:
picker.update({ options: { provider: 'leaflet' }, mode: 'readonly', value: picker.getValue() });
// On removal/replacement of the host settings panel:
picker.destroy();
```

The helper creates a hidden input with JSON `{ "lat": ..., "lng": ... }`, dispatches bubbling `input`/`change` events on user selection, and supports native form reset/required validation. `setValue()` does not call `onchange`; reset does. Disabled maps do not submit values. `update()` replaces the map configuration, not the embed URL/title/form name/height. Call `destroy()` before replacing a dynamic settings panel. Multiple containers can host independent pickers.

WooCommerce custom settings fields still need a PHP renderer and a save handler. Enqueue your parent entry only on the relevant settings screen using `wp_enqueue_script_module()` (WordPress 6.5+), and pass the plugin-owned asset URL with `wp_json_encode()` rather than concatenating unescaped HTML. Validate latitude `[-90,90]` and longitude `[-180,180]` again on the server; retain WooCommerce's capability and nonce checks. The widget does not register settings or save data itself.

## Svelte parent (optional)

```svelte
<script>
  import { MapPickerIframe } from '@yan-ad/woopify';
  let location = $state({ lat: -6.2, lng: 106.816666 });
</script>

<MapPickerIframe
  src="/wp-content/plugins/my-plugin/assets/map-picker-iframe/index.html"
  options={{ provider: 'leaflet' }}
  name="warehouse_coordinates"
  bind:value={location}
/>
```

## Configuration

`src` is required and points to the shipped iframe page. `options`, `value`, `center`, `zoom` (0–22), `mode`, `readOnly`, `disabled`, and `polyline` follow MapPicker behavior: editable uses a fixed center dot, readonly displays a marker/route. `primaryColor` accepts a six-digit hex color. The separate iframe has no label/details wrapper; use the parent page's field label and the iframe `title`. `loadAdapter`, snippets, arbitrary CSS, and icon components cannot cross the message boundary.

Google requires `{ provider: 'google', apiKey: 'browser-key' }`. Restrict browser keys to the **iframe's serving origin**; never pass a server secret. Leaflet tiles/SDK and Google scripts are still loaded only inside the iframe. Provider attribution remains visible.

## Trust, CSP, and hosting

Host the iframe page yourself on a trusted HTTP(S) origin. It is CSS/document isolation, **not a sandbox for untrusted code**. Do not add an opaque-origin sandbox: the protocol rejects `null` origins. Both sides check exact normalized origin, window source, channel ID, and message shape; no wildcard `postMessage` target is used. Coordinates/API configuration are sent through messages, not query parameters. The URL fragment contains only channel ID and parent origin.

Your parent CSP must permit the iframe via `frame-src`. The iframe's own CSP must allow its JS/CSS assets, provider scripts, tiles/images and connections (or configure your own hosting/provider). Its `frame-ancestors` policy must allow the intended parent origin. Ensure the web server serves `index.html` as HTML, not the parent SPA fallback. Cross-origin iframe hosting is supported; redirects to a different origin are intentionally rejected. Google live verification requires an application-owned valid browser API key.

## Encoded routes and endpoint pins

In readonly mode, routes display a green start pin and a red end pin at their first and last coordinates, not at the separate selected `value`. A closed route has one shared endpoint pin. Without a route, the standalone `value` pin is still displayed. Editable mode ignores the route and keeps the fixed center picker.

`polyline` accepts a `MapPoint[]` or a Google encoded-polyline string. `polylinePrecision` defaults to `5`; set `6` for polyline6 responses. This decodes supplied geometry; it does not request road directions or generate a route.

```js
const config = {
  options: { provider: 'leaflet' },
  mode: 'readonly',
  polyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
  polylinePrecision: 5,
};

// Optional explicit decoding (also exported by /map-picker-iframe):
import { decodePolyline } from '@yan-ad/woopify';
const points = decodePolyline(config.polyline, 5);
```

`decodePolyline()` returns `{ lat, lng }[]`, rejects malformed/truncated/out-of-range input with an Error, and limits routes to 10,000 points. Invalid encoded strings should be caught/validated before assigning API responses to the component.

## Circular location boundary

Use `boundary={{ center: { lat: -6.2, lng: 106.816666 }, radius: 5000 }}` to allow selections within **5,000 meters** of the center. Supported by both Leaflet and Google, including the iframe helper's configuration. Radius must be finite, positive and no greater than 20,015,000 meters.

The map shows a red dashed circle outline with no interior fill. The area outside the circle is darkened with a transparent, non-interactive overlay; the allowed delivery area stays clear. Shading follows pan/zoom and is removed when the boundary is removed. Editable picks outside it are rejected and the view returns to the last allowed value (or boundary center if none). Users can still pan/zoom; this is a selection boundary, not a rectangular camera lock. Boundary changes update without remounting the SDK. Custom adapters may implement optional `setBoundary(boundary, color)` to render it; selection validation remains in the component.

An externally assigned outside value is excluded from hidden-input submission and fails native form validity even when the field is optional. Changing a boundary does not silently overwrite your bound value. Readonly routes are not clipped by this boundary. Repeat geographic validation on the server; browser checks are not an authorization/security boundary.

## Disabled map interaction

`disabled` keeps the map's original colors and opacity. It prevents dragging/panning and location selection, while the Zoom in/Zoom out buttons remain enabled once the map is ready. SDK pointer gestures and keyboard panning are locked; zoom buttons still call the provider's zoom API. Re-enabling restores interactions without remounting. The disabled form value remains excluded from submission. Custom adapters should implement optional `setDisabled(disabled)` for the same gesture lock.

## Shared providers and map props

MapPicker and MapPickerIframe use the same map engine and provider options. Set `options: { provider: 'google', apiKey: browserKey }` for Google, or `{ provider: 'leaflet' }` for Leaflet. No Map ID is required. The iframe playground includes a Google provider toggle and browser-key field. Restrict the key to the iframe asset origin and enable billing/Maps JavaScript API.

Both support `value`, `center`, `zoom`, `mode`, `readOnly`, `disabled`, `boundary`, `polyline`, `polylinePrecision`, plus `accessibilityLabel`, `loadingLabel`, `errorLabel`, `zoomInLabel`, `zoomOutLabel`, `recenterLabel`, and `fitLabel`. The iframe configuration type derives these fields directly from MapPickerProps. `height`, `name`, `required`, and callbacks belong to the parent bridge. `src`/`title` are iframe-specific; snippets and `loadAdapter` functions are intentionally not serializable across frames.
