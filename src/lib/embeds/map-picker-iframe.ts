import { withinMapBoundary } from '../components/forms/map-boundary';
import {
  mapIframeChannel,
  parseMapIframeConfig,
  sameOrigin,
  isMapPoint,
  type MapPickerIframeConfig,
} from './map-picker-iframe-protocol';
import type { MapPoint } from '../components/forms/map-picker-types';
export type { MapPickerIframeConfig } from './map-picker-iframe-protocol';
export interface MapPickerIframeOptions extends MapPickerIframeConfig {
  /** URL of the self-hosted map-picker-iframe/index.html build. */
  src: string;
  title?: string;
  height?: number;
  name?: string;
  required?: boolean;
  onchange?: (point: MapPoint | undefined) => void;
  onready?: () => void;
  onerror?: (error: Error) => void;
}
export interface MapPickerIframeController {
  readonly iframe: HTMLIFrameElement;
  getValue(): MapPoint | undefined;
  setValue(value: MapPoint | undefined): void;
  update(config: MapPickerIframeConfig): void;
  destroy(): void;
}
/** A framework-free parent bridge. The map's Svelte runtime runs exclusively in the iframe. */
export function mountMapPickerIframe(
  target: HTMLElement,
  settings: MapPickerIframeOptions,
): MapPickerIframeController {
  const doc = target.ownerDocument;
  const host = doc.defaultView;
  if (!host) throw new Error('Map Picker Iframe needs a browser document');
  const url = new URL(settings.src, doc.baseURI);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
    throw new Error('Map Picker Iframe requires an HTTP(S) URL without credentials');
  let config = parseMapIframeConfig(settings);
  const initial = config.value ? { ...config.value } : undefined;
  const id = host.crypto.randomUUID();
  url.hash = new URLSearchParams({ channel: id, parentOrigin: host.location.origin }).toString();
  const iframe = doc.createElement('iframe');
  iframe.title = settings.title ?? 'Map location picker';
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  iframe.style.cssText = `display:block;width:100%;height:${Math.max(160, settings.height ?? 320)}px;border:0;`;
  // This is a trusted, self-hosted application, not an untrusted HTML sandbox.
  const input = doc.createElement('input');
  input.type = 'hidden';
  if (settings.name) input.name = settings.name;
  const validation = doc.createElement('input');
  validation.type = 'text';
  validation.tabIndex = -1;
  validation.setAttribute('aria-label', iframe.title);
  validation.style.cssText =
    'position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;';
  validation.required = settings.required ?? false;
  let connected = false;
  let destroyed = false;
  const getValue = () => (config.value ? { ...config.value } : undefined);
  function sync() {
    const allowed = config.value && withinMapBoundary(config.value, config.boundary);
    input.value = allowed ? JSON.stringify(config.value) : '';
    input.disabled = config.disabled ?? false;
    validation.disabled = config.disabled ?? false;
    validation.value = config.value ? 'selected' : '';
    validation.setCustomValidity(
      config.value && !allowed
        ? 'Choose a location inside the allowed area.'
        : settings.required && !config.value
          ? 'Choose a map location.'
          : '',
    );
  }
  function send() {
    if (!destroyed && connected)
      iframe.contentWindow?.postMessage(
        { channel: mapIframeChannel, id, type: 'configure', config },
        url.origin,
      );
  }
  function update(next: MapPickerIframeConfig) {
    if (destroyed) return;
    const parsed = parseMapIframeConfig(next);
    if (JSON.stringify(parsed) === JSON.stringify(config)) return;
    config = parsed;
    sync();
    send();
  }
  const receive = (event: MessageEvent) => {
    if (destroyed || event.source !== iframe.contentWindow || !sameOrigin(event.origin, url.origin))
      return;
    const data = event.data;
    if (!data || data.channel !== mapIframeChannel || data.id !== id) return;
    if (data.type === 'connect') {
      connected = true;
      send();
    } else if (data.type === 'ready') settings.onready?.();
    else if (data.type === 'error')
      settings.onerror?.(
        new Error('Map could not be loaded. Check iframe/provider configuration.'),
      );
    else if (
      data.type === 'change' &&
      !config.disabled &&
      !config.readOnly &&
      config.mode !== 'readonly' &&
      isMapPoint(data.value) &&
      withinMapBoundary(data.value, config.boundary)
    ) {
      if (config.value?.lat === data.value.lat && config.value?.lng === data.value.lng) return;
      config = { ...config, value: { lat: data.value.lat, lng: data.value.lng } };
      sync();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      settings.onchange?.(getValue());
    }
  };
  const invalid = (event: Event) => {
    event.preventDefault();
    iframe.focus();
  };
  const reset = (event: Event) => {
    queueMicrotask(() => {
      if (destroyed || event.defaultPrevented) return;
      update({ ...config, value: initial });
      settings.onchange?.(getValue());
    });
  };
  const form = target.closest('form');
  host.addEventListener('message', receive);
  validation.addEventListener('invalid', invalid);
  form?.addEventListener('reset', reset);
  sync();
  target.append(iframe, input, validation);
  iframe.src = url.href;
  return {
    iframe,
    getValue,
    update,
    setValue(value) {
      update({ ...config, value });
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      host.removeEventListener('message', receive);
      form?.removeEventListener('reset', reset);
      iframe.remove();
      input.remove();
      validation.remove();
    },
  };
}

export { decodePolyline } from '../components/forms/map-polyline';
export type { MapPolyline } from '../components/forms/map-polyline';
