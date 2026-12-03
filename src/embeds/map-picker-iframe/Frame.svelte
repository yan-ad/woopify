<script lang="ts">
  import type { Component } from 'svelte';
  import type { Writable } from 'svelte/store';
  import type { MapPickerProps } from '../../lib/components/forms/map-picker-types';
  import type { MapPickerIframeConfig } from '../../lib/embeds/map-picker-iframe-protocol';
  let {
    config,
    send,
    component: Map,
  }: {
    config: Writable<MapPickerIframeConfig | undefined>;
    send: (type: string, value?: unknown) => void;
    component: Component<MapPickerProps>;
  } = $props();
  let height = $state(320);
</script>

<svelte:window bind:innerHeight={height} />
{#if $config}
  <div style:--woopify-primary={$config.primaryColor ?? '#101010'}>
    <Map
      {...$config}
      height={Math.max(160, height)}
      onchange={(point) => send('change', { lat: point.lat, lng: point.lng })}
      onready={() => send('ready')}
      onerror={() => send('error')}
    />
  </div>
{/if}
