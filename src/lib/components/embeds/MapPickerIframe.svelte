<script lang="ts">
  import { untrack } from 'svelte';
  import {
    mountMapPickerIframe,
    type MapPickerIframeOptions,
  } from '../../embeds/map-picker-iframe';
  import type { MapPickerIframeController } from '../../embeds/map-picker-iframe';
  import { parseMapIframeConfig } from '../../embeds/map-picker-iframe-protocol';
  import type { LockedProps } from '../../types';
  let { value = $bindable(), ...settings }: MapPickerIframeOptions & LockedProps = $props();
  let target: HTMLDivElement;
  let controller = $state.raw<MapPickerIframeController>();
  // Keep current callbacks/config without recreating the iframe for coordinate changes.
  const config = $derived(parseMapIframeConfig({ ...settings, value }));
  const embedKey = $derived(
    JSON.stringify([
      settings.src,
      settings.title,
      settings.height,
      settings.name,
      settings.required,
    ]),
  );
  $effect(() => {
    if (!embedKey) return;
    const instance = untrack(() =>
      mountMapPickerIframe(target, {
        src: settings.src,
        title: settings.title,
        height: settings.height,
        name: settings.name,
        required: settings.required,
        ...config,
        onchange(point) {
          value = point;
          settings.onchange?.(point);
        },
        onready() {
          settings.onready?.();
        },
        onerror(error) {
          settings.onerror?.(error);
        },
      }),
    );
    controller = instance;
    return () => {
      instance.destroy();
    };
  });
  $effect(() => {
    controller?.update(config);
  });
</script>

<div bind:this={target}></div>
