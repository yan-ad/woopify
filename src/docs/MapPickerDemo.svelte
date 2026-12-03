<script lang="ts">
  import { MapPicker, Button, Switch, TextField, type MapPoint } from '../lib';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import ExampleCard from './ExampleCard.svelte';
  let enabled = $state(false);
  let editable = $state(true);
  let disabled = $state(false);
  let google = $state(false);
  let apiKey = $state('');
  let mapId = $state('');
  let value = $state<MapPoint>({ lat: -6.2, lng: 106.816666 });
  let editableExample = $state(false);
  let readonlyExample = $state(false);
  let picked = $state<MapPoint>({ lat: -6.2, lng: 106.816666 });
  const path = [
    { lat: -6.21, lng: 106.8 },
    { lat: -6.2, lng: 106.816666 },
    { lat: -6.185, lng: 106.83 },
  ];
  const code = $derived(
    `<MapPicker options={${google ? "{ provider: 'google', apiKey: YOUR_BROWSER_KEY, mapId: YOUR_MAP_ID }" : "{ provider: 'leaflet' }"}} mode="${editable ? 'editable' : 'readonly'}" bind:value${editable ? '' : ' polyline={route}'} />`,
  );
</script>

<p>
  Universal location picker with Leaflet and Google Maps adapters. Loading a map contacts third
  parties; enable the preview only if you consent to loading its SDK and tiles. Google browser keys
  must be referrer/API restricted. Keys entered here are not stored or added to code snippets.
</p>
<section id="docs-playground" tabindex="-1">
  <PlaygroundFrame
    {code}
    previewWidth="100%"
    onreset={() => {
      enabled = false;
      editable = true;
      disabled = false;
      google = false;
      apiKey = '';
      mapId = '';
    }}
  >
    {#if enabled}<MapPicker
        options={google ? { provider: 'google', apiKey, mapId } : { provider: 'leaflet' }}
        mode={editable ? 'editable' : 'readonly'}
        bind:value
        polyline={editable ? [] : path}
        {disabled}
        label="Shipment location"
      />{:else}<Button onclick={() => (enabled = true)}>Load map preview</Button>{/if}
    {#snippet properties()}
      <Switch label="Load preview" bind:checked={enabled} /><Switch
        label="Editable pin"
        bind:checked={editable}
      /><Switch label="disabled" bind:checked={disabled} /><Switch
        label="Google Maps provider"
        bind:checked={google}
      />
      {#if google}<TextField label="Google browser API key" bind:value={apiKey} /><TextField
          label="Google map ID"
          bind:value={mapId}
        />{/if}
    {/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1">
  <h2>Properties</h2>
  <ul>
    <li>
      <code>options</code>: provider: leaflet (tileUrl/attribution optional), or google with apiKey
      and mapId required. Optional nonce for CSP.
    </li>
    <li>
      <code>mode</code>: editable (default) or readonly. readOnly also locks the pin; disabled
      disables map interaction and controls.
    </li>
    <li>
      <code>value</code>: bindable lat/lng point. onchange(point) fires only on user pin updates.
    </li>
    <li>
      <code>polyline</code>: point array for readonly only; ignored in editable mode. No route API
      is called.
    </li>
    <li>
      <code>center</code>, <code>zoom</code>, <code>height</code>: viewport settings (default
      Jakarta, zoom 13, 320px).
    </li>
    <li>
      <code>loadAdapter</code>: custom asynchronous adapter loader for app-owned SDKs/testing.
    </li>
    <li>
      Standard label/details/error/name/required props. Form submission uses JSON coordinates.
    </li>
    <li><code>onready</code>, <code>onerror</code>, configurable loading/error/control labels.</li>
  </ul>
</section>
<section id="docs-examples" tabindex="-1">
  <h2>Examples</h2>
  <ExampleCard
    index={0}
    example={{
      title: 'Editable address picker',
      description:
        'Drag the map underneath a fixed center pin. The selected coordinates update after the map settles. No polyline is rendered.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={'<MapPicker options={{ provider: "leaflet" }} mode="editable" bind:value={location} />'}
  >
    {#snippet preview()}<div class="map-example">
        {#if editableExample}<MapPicker
            options={{ provider: 'leaflet' }}
            mode="editable"
            bind:value={picked}
            label="Choose location"
          />
          <p>{picked.lat.toFixed(6)}, {picked.lng.toFixed(6)}</p>{:else}<Button
            onclick={() => (editableExample = true)}>Load editable example</Button
          >{/if}
      </div>{/snippet}
  </ExampleCard>
  <ExampleCard
    index={1}
    example={{
      title: 'Readonly location and route',
      description:
        'Inspect the fixed location and route with pan/zoom. Moving the map does not change the selected coordinates.',
      nodes: [],
      warnings: [],
      source: '',
    }}
    sourceCode={'<MapPicker options={{ provider: "leaflet" }} mode="readonly" value={location} polyline={route} />'}
  >
    {#snippet preview()}<div class="map-example">
        {#if readonlyExample}<MapPicker
            options={{ provider: 'leaflet' }}
            mode="readonly"
            value={{ lat: -6.2, lng: 106.816666 }}
            polyline={path}
            label="Shipment route"
          />{:else}<Button onclick={() => (readonlyExample = true)}>Load readonly example</Button
          >{/if}
      </div>{/snippet}
  </ExampleCard>
</section>
<p>
  Readonly retains pan, zoom and route display; it does not permit moving the pin. Editable uses a
  stationary center pin; dragging the map chooses coordinates after movement ends. Editable ignores
  polyline. Custom Woopify controls replace optional provider controls without removing attribution.
  Existing Google SDKs can be reused; one page cannot load conflicting Google key/language/region
  settings. OpenStreetMap public tiles are suitable for the demo, not an SLA-backed production tile
  service.
</p>

<style>
  .map-example {
    inline-size: 100%;
  }
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
  }
</style>
