<script lang="ts">
  import { Button, Switch, TextField, type MapPoint } from '../lib';
  import MapPickerIframe from '../lib/components/embeds/MapPickerIframe.svelte';
  import PlaygroundFrame from './PlaygroundFrame.svelte';
  import CodePanel from './CodePanel.svelte';

  const src = `${import.meta.env.BASE_URL}map-picker-iframe/index.html`;
  const initial = { lat: -6.2, lng: 106.816666 };
  const path = [{ lat: -6.21, lng: 106.8 }, initial, { lat: -6.185, lng: 106.83 }];
  let enabled = $state(false);
  let checking = $state(false);
  let editable = $state(true);
  let disabled = $state(false);
  let bounded = $state(false);
  let google = $state(false);
  let apiKey = $state('');
  let value = $state<MapPoint | undefined>({ ...initial });
  let error = $state('');
  let status = $state('Preview not loaded');
  let nativeValue = $state('');
  let submitted = $state('');
  let hostForm: HTMLFormElement;
  const code = $derived(`<script>
  import { MapPickerIframe } from '@yan-ad/woopify';
  let location = $state({ lat: -6.2, lng: 106.816666 });
${'</' + 'script>'}

<form>
  <MapPickerIframe
    src="/map-picker-iframe/index.html"
    options={{ ${google ? "provider: 'google', apiKey: YOUR_BROWSER_KEY" : "provider: 'leaflet'"} }}
    mode="${editable ? 'editable' : 'readonly'}"
    bind:value={location}
    name="location"${disabled ? '\n    disabled' : ''}${editable ? '' : '\n    polyline={route}'}
  />
</form>`);
  const bridgeCode = `import { mountMapPickerIframe } from '@yan-ad/woopify/map-picker-iframe';

// #map lives inside your existing HTML form.
const picker = mountMapPickerIframe(document.querySelector('#map'), {
  src: '/map-picker-iframe/index.html',
  options: { provider: 'leaflet' },
  name: 'location',
  value: { lat: -6.2, lng: 106.816666 },
  onchange(point) { console.log(point); },
});
// In your host's teardown handler:
// picker.destroy();`;

  function readNativeValue() {
    nativeValue = hostForm?.querySelector<HTMLInputElement>('input[name="location"]')?.value ?? '';
  }
  $effect(() => {
    // The component synchronizes its host input after bound values/configuration change.
    if ([value, disabled, enabled].length) queueMicrotask(readNativeValue);
  });
  async function loadPreview() {
    if (google && !apiKey.trim()) {
      error = 'Enter a Google browser API key.';
      return;
    }
    checking = true;
    error = '';
    try {
      const response = await fetch(src, { cache: 'no-store' });
      const html = await response.text();
      if (!response.ok || !html.includes('<title>Map Picker Iframe</title>')) {
        throw new Error(
          'Iframe assets are missing. Run npm run build first, then reload this preview.',
        );
      }
      status = 'Loading map…';
      enabled = true;
    } catch (cause) {
      error = cause instanceof Error ? cause.message : 'Could not load the iframe assets.';
    } finally {
      checking = false;
    }
  }
</script>

<p>
  An isolated map app for existing HTML forms and host pages that do not use Svelte. Unlike
  MapPicker in Forms, the map runtime and styles live inside a self-hosted iframe; a small parent
  bridge keeps native form coordinates in sync.
</p>
<p>
  Build once with <code>npm run build</code> before running the docs preview. Deploy the complete
  <code>dist/map-picker-iframe/</code> folder at your iframe URL, including its assets. The
  <code>src</code> prop is required; use your deployment base path, not a third-party embed URL.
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
      bounded = false;
      value = { ...initial };
      error = '';
      status = 'Preview not loaded';
      submitted = '';
    }}
  >
    <form
      class="host-form"
      bind:this={hostForm}
      oninput={readNativeValue}
      onchange={readNativeValue}
      onsubmit={(event) => {
        event.preventDefault();
        submitted = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <p class="privacy-note">
        Loading the preview contacts the selected provider: Google Maps, or Leaflet SDK and
        OpenStreetMap tile servers. No map or third-party requests are made until you choose to load
        it.
      </p>
      {#if enabled}
        <MapPickerIframe
          {src}
          options={google ? { provider: 'google', apiKey } : { provider: 'leaflet' }}
          mode={editable ? 'editable' : 'readonly'}
          polyline={editable ? [] : path}
          {disabled}
          boundary={bounded ? { center: initial, radius: 5000 } : undefined}
          bind:value
          name="location"
          title="Shipment location map"
          onready={() => {
            status = 'Map ready';
            readNativeValue();
          }}
          onerror={(cause) => {
            error = cause.message;
            status = 'Map unavailable';
          }}
        />
        <Button
          onclick={() => {
            enabled = false;
            status = 'Preview unloaded';
          }}>Unload preview</Button
        >
      {:else}
        <Button disabled={checking} onclick={loadPreview}>
          {checking ? 'Checking assets…' : 'Load iframe preview'}
        </Button>
      {/if}
      {#if error}<p role="alert">{error}</p>{/if}
      <p role="status">{status}</p>
      <label for="iframe-native-value">Native host input value (JSON)</label>
      <input id="iframe-native-value" readonly value={nativeValue} />
      <p class="privacy-note">
        This readout mirrors the bridge's native <code>input[name="location"]</code> outside the iframe.
        Disabled inputs are omitted from form submission.
      </p>
      <Button type="submit" disabled={!enabled}>Inspect form data</Button>
      {#if submitted}<output aria-live="polite">{submitted}</output>{/if}
    </form>
    {#snippet properties()}
      <Switch label="Editable pin" bind:checked={editable} />
      <Switch label="disabled" bind:checked={disabled} />
      <Switch
        label="Google Maps provider"
        bind:checked={google}
        onchange={() => {
          enabled = false;
          error = '';
        }}
      />
      {#if google}<TextField
          label="Google browser API key"
          bind:value={apiKey}
          oninput={() => {
            enabled = false;
          }}
        />{/if}
      <Switch label="Limit selection to 5 km" bind:checked={bounded} />
      <p>Readonly keeps pan and zoom, fixes the selected pin, and displays the example route.</p>
    {/snippet}
  </PlaygroundFrame>
</section>
<section id="docs-properties" tabindex="-1">
  <h2>Properties</h2>
  <ul>
    <li><code>src</code>: required HTTP(S) URL of your trusted, self-hosted iframe app.</li>
    <li>
      <code>options</code>: Leaflet by default; Google requires a referrer/API-restricted browser
      key. Never send server secrets.
    </li>
    <li>
      <code>value</code>: bindable lat/lng coordinates; <code>onchange</code> reports user selection.
    </li>
    <li>
      <code>mode</code>, <code>readOnly</code>, <code>disabled</code>, <code>polyline</code>:
      editable or fixed-pin map behavior.
    </li>
    <li><code>name</code>, <code>required</code>: native parent-form submission and validation.</li>
    <li>
      <code>title</code>, <code>height</code>, <code>center</code>, <code>zoom</code>,
      <code>onready</code>, <code>onerror</code>: frame presentation and lifecycle.
    </li>
  </ul>
</section>
<section id="docs-examples" tabindex="-1">
  <h2>Plain HTML host bridge</h2>
  <p>
    The framework-free entry mounts into a container in your existing form. Coordinate updates
    dispatch native input/change events; reset restores the initial selection. Call
    <code>destroy()</code> during host cleanup, not immediately after mounting.
  </p>
  <CodePanel code={bridgeCode} />
  <p>
    The bridge checks the iframe window, exact origin, and per-instance message channel. Serve only
    trusted iframe assets and allow their origin in your host's CSP <code>frame-src</code>; the
    iframe's policy must also allow your selected SDK and tile provider. An iframe isolates styles,
    not an untrusted application's privileges.
  </p>
</section>

<style>
  section {
    margin-block: 24px;
    scroll-margin-block-start: 100px;
  }
  h2 {
    font-size: 20px;
  }
  .host-form {
    inline-size: 100%;
    display: grid;
    gap: 12px;
  }
  .host-form p {
    margin: 0;
  }
  .privacy-note {
    color: var(--p-color-text-secondary, #616161);
    font-size: 13px;
  }
  input {
    inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid #8a8a8a;
    border-radius: 8px;
    background: var(--p-color-bg-surface, #fff);
    color: inherit;
    font: inherit;
  }
  output {
    overflow-wrap: anywhere;
  }
</style>
