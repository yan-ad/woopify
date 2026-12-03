import { afterEach, expect, it, vi } from 'vitest';
import { mountMapPickerIframe } from '../src/lib/embeds/map-picker-iframe';
import {
  mapIframeChannel,
  parseMapIframeConfig,
  sameOrigin,
} from '../src/lib/embeds/map-picker-iframe-protocol';
const cleanup: (() => void)[] = [];
afterEach(() => {
  cleanup.splice(0).forEach((fn) => fn());
  document.body.replaceChildren();
});
function setup(extra = {}) {
  document.body.innerHTML = '<form><div id="map"></div></form>';
  const target = document.getElementById('map')!;
  const onchange = vi.fn();
  const picker = mountMapPickerIframe(target, {
    src: 'https://maps.example.test/index.html',
    options: { provider: 'leaflet' },
    name: 'location',
    required: true,
    onchange,
    ...extra,
  });
  cleanup.push(() => picker.destroy());
  const id = new URLSearchParams(new URL(picker.iframe.src).hash.slice(1)).get('channel');
  function message(
    type: string,
    value?: unknown,
    origin = 'https://maps.example.test',
    source: Window | null = picker.iframe.contentWindow,
  ) {
    window.dispatchEvent(
      new MessageEvent('message', {
        origin,
        source,
        data: { channel: mapIframeChannel, id, type, value },
      }),
    );
  }
  return { target, picker, message, onchange };
}
it('connects using an exact target origin and rejects spoofed origins/sources/coordinates', () => {
  const { picker, message, onchange } = setup();
  const post = vi.spyOn(picker.iframe.contentWindow!, 'postMessage');
  message('connect');
  expect(post).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'configure' }),
    'https://maps.example.test',
  );
  message('change', { lat: 1, lng: 2 }, 'https://maps.example.test.attacker.test');
  message('change', { lat: 1, lng: 2 }, 'null');
  message('change', { lat: 1, lng: 2 }, 'https://maps.example.test', window);
  message('change', { lat: 100, lng: 2 });
  expect(onchange).not.toHaveBeenCalled();
  message('change', { lat: 1, lng: 2 });
  expect(picker.getValue()).toEqual({ lat: 1, lng: 2 });
  expect(onchange).toHaveBeenCalledOnce();
});
it('keeps form values, required validation and reset in the parent document', async () => {
  const { target, picker, message } = setup();
  const form = target.closest('form')!;
  expect(form.checkValidity()).toBe(false);
  message('change', { lat: -6, lng: 106 });
  expect(form.checkValidity()).toBe(true);
  expect(new FormData(form).get('location')).toBe('{"lat":-6,"lng":106}');
  const value = picker.getValue()!;
  value.lat = 30;
  expect(picker.getValue()?.lat).toBe(-6);
  form.reset();
  await Promise.resolve();
  expect(picker.getValue()).toBeUndefined();
  expect(new FormData(form).get('location')).toBe('');
  picker.setValue({ lat: 2, lng: 3 });
  expect(picker.getValue()).toEqual({ lat: 2, lng: 3 });
});
it('ignores readonly changes, supports disabled submission, and cleans up idempotently', () => {
  const { target, picker, message, onchange } = setup({
    readOnly: true,
    value: { lat: 1, lng: 2 },
  });
  message('change', { lat: 3, lng: 4 });
  expect(onchange).not.toHaveBeenCalled();
  picker.update({ options: { provider: 'leaflet' }, disabled: true });
  expect(new FormData(target.closest('form')!).has('location')).toBe(false);
  picker.destroy();
  picker.destroy();
  expect(target.children).toHaveLength(0);
  message('change', { lat: 3, lng: 4 });
  expect(onchange).not.toHaveBeenCalled();
});
it('validates URLs and configuration and normalizes tuple origins', () => {
  expect(sameOrigin('https://example.test:443/path', 'https://example.test')).toBe(true);
  expect(sameOrigin('null', 'null')).toBe(false);
  expect(() => parseMapIframeConfig({ options: { provider: 'google' } })).toThrow();
  expect(() =>
    parseMapIframeConfig({ options: { provider: 'leaflet' }, primaryColor: 'red;display:none' }),
  ).toThrow();
  const target = document.createElement('div');
  expect(() =>
    mountMapPickerIframe(target, { src: 'javascript:alert(1)', options: { provider: 'leaflet' } }),
  ).toThrow();
});
it('does not echo unchanged coordinates or resend identical configuration', () => {
  const { picker, message, onchange } = setup({ value: { lat: 1, lng: 2 } });
  const post = vi.spyOn(picker.iframe.contentWindow!, 'postMessage');
  message('connect');
  post.mockClear();
  picker.setValue({ lat: 1, lng: 2 });
  message('change', { lat: 1, lng: 2 });
  expect(post).not.toHaveBeenCalled();
  expect(onchange).not.toHaveBeenCalled();
});
it('enforces the same circle in the host form and rejects forged outside picks', () => {
  const boundary = { center: { lat: 0, lng: 0 }, radius: 1000 };
  const { target, picker, message, onchange } = setup({ boundary, value: { lat: 0, lng: 0 } });
  message('change', { lat: 1, lng: 1 });
  expect(onchange).not.toHaveBeenCalled();
  expect(picker.getValue()).toEqual({ lat: 0, lng: 0 });
  picker.setValue({ lat: 1, lng: 1 });
  expect(target.closest('form')!.checkValidity()).toBe(false);
  expect(new FormData(target.closest('form')!).get('location')).toBe('');
});
it('sends API-key-only Google options and shared map props through the iframe bridge', () => {
  const boundary = { center: { lat: 1, lng: 2 }, radius: 5000 };
  const { picker, message } = setup({
    options: { provider: 'google', apiKey: 'browser-key', language: 'id', region: 'ID' },
    boundary,
    mode: 'readonly',
    zoomInLabel: 'Perbesar',
    accessibilityLabel: 'Lokasi pengiriman',
  });
  const post = vi.spyOn(picker.iframe.contentWindow!, 'postMessage');
  message('connect');
  expect(post).toHaveBeenCalledWith(
    expect.objectContaining({
      config: expect.objectContaining({
        options: { provider: 'google', apiKey: 'browser-key', language: 'id', region: 'ID' },
        boundary,
        mode: 'readonly',
        zoomInLabel: 'Perbesar',
        accessibilityLabel: 'Lokasi pengiriman',
      }),
    }),
    'https://maps.example.test',
  );
  const iframe = picker.iframe;
  picker.update({ options: { provider: 'leaflet' }, zoomOutLabel: 'Perkecil' });
  expect(picker.iframe).toBe(iframe);
  expect(post).toHaveBeenLastCalledWith(
    expect.objectContaining({
      config: expect.objectContaining({
        options: { provider: 'leaflet' },
        zoomOutLabel: 'Perkecil',
      }),
    }),
    'https://maps.example.test',
  );
});
it('rejects invalid Google keys and non-string labels at the message boundary', () => {
  for (const apiKey of ['', '   ', 123, {}])
    expect(() => parseMapIframeConfig({ options: { provider: 'google', apiKey } })).toThrow();
  expect(() =>
    parseMapIframeConfig({ options: { provider: 'leaflet' }, zoomInLabel: {} }),
  ).toThrow();
});
