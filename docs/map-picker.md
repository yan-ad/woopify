# MapPicker

Forms → MapPicker (`/map-picker`). A shared UI over Leaflet or Google Maps. SDKs load on mount, not during SSR. No map runtime is included in the component tarball.

```svelte
<script lang="ts">
  import { MapPicker, type MapPoint } from '@yan-ad/woopify';
  let location = $state<MapPoint>({ lat: -6.2, lng: 106.816666 });
</script>

<MapPicker label="Pickup location" options={{ provider: 'leaflet' }} bind:value={location} />
<MapPicker
  options={{ provider: 'google', apiKey: browserKey }}
  mode="readonly"
  value={location}
  polyline={route}
/>
```

- `mode="editable"` (default): a fixed dot stays at the map center; drag/pan the map to select its center when movement settles. The dot itself is not draggable. `mode="readonly"`/`readOnly` disable pin management but retain pan, zoom and polyline display. `disabled` makes map and controls noninteractive.
- `value` is bindable `{ lat, lng }`; `onchange(point)` is for user changes only. Coordinates must be finite and within ±90/±180. `polyline` is a point array displayed only in readonly mode. Editable ignores it and hides Fit route; it focuses on address-coordinate selection, not route editing or automatic reverse geocoding.
- `center`, `zoom`, `height` configure the view (default Jakarta, 13, 320px). In editable mode, updating value recenters the map; readonly values update the geographic marker without moving the viewport. use the Center on pin control. Zoom, recenter and fit controls use icon-only Woopify ButtonGroup with Tooltip. Register plus, minus, locate and expand icons in your app, or provide them through IconProvider. Provider legal attribution is never removed.
- Standard label/details/error/required/name props. `name` submits coordinates as JSON; required participates in native validation. Form reset restores the initial pin. `onready` and `onerror` report loading; errors do not expose SDK credentials.
- Customize loading/error/control text via loadingLabel, errorLabel, zoomInLabel, zoomOutLabel, recenterLabel, fitLabel.

## Providers

Leaflet 2.0.0-beta.5 (pinned prerelease) JS/CSS is loaded from unpkg. Default tiles are OpenStreetMap with visible attribution. Production applications should configure `tileUrl` and trusted provider `attribution` HTML according to their tile service terms; public OSM tiles have no SLA and prohibit bulk/offline prefetch. No default marker-image assets are needed. CDN/network requests disclose IP and viewed map areas: obtain any required consent before mounting.

Google options require only `apiKey`. Pins use custom OverlayView rendering, so no Map ID is needed. Enable billing and Maps JavaScript API, restrict browser keys by HTTP referrer and API, and monitor usage. A browser key is public configuration, not a server secret. The SDK uses the weekly channel; keys/language/region are shared per page and conflicting configurations are rejected. SDK script loads persist after unmount, while maps/listeners/markers/lines are cleaned up.

Both options accept `nonce` for script/style CSP. Allow required SDK/tile origins in CSP. To avoid CDN loading or reuse your own bundled SDK configuration, supply `loadAdapter(config): Promise<MapPickerAdapter>`; public adapter types are exported. Never put credentials or user strings in attribution HTML. No API-key persistence or browser geolocation permission request is performed.

The UI disables provider-owned optional controls but does not replace the map renderer, attribution, Google logos, or third-party content inside it. Editable means pin click/drag plus viewport controls, not a polygon/polyline drawing toolkit.

Leaflet uses the official beta.5 global distribution privately and restores any previous window.L after loading. Version 2 is prerelease; verify compatibility and tile behavior before production rollout. Only the component loads the SDK at runtime; no Leaflet runtime is bundled in the library tarball.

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
