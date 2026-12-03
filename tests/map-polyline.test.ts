import { expect, it } from 'vitest';
import {
  decodePolyline,
  mapMarkerPoints,
  resolveMapPolyline,
} from '../src/lib/components/forms/map-polyline';
import { parseMapIframeConfig } from '../src/lib/embeds/map-picker-iframe-protocol';
const encoded = '_p~iF~ps|U_ulLnnqC_mqNvxq`@';
const route = [
  { lat: 38.5, lng: -120.2 },
  { lat: 40.7, lng: -120.95 },
  { lat: 43.252, lng: -126.453 },
];
it('decodes the official Google example without loading a provider SDK', () => {
  expect(decodePolyline(encoded)).toEqual(route);
  expect(resolveMapPolyline(encoded)).toEqual(route);
  expect(decodePolyline(encoded, 6)).toEqual([
    { lat: 3.85, lng: -12.02 },
    { lat: 4.07, lng: -12.095 },
    { lat: 4.3252, lng: -12.6453 },
  ]);
  expect(decodePolyline('')).toEqual([]);
});
it.each(['_', '?', '\u0000?', '~~~~~~~~~~~~?', '_p~iF~ps|U_ulLnnqC_mqNvxq`'])(
  'rejects malformed strings: %s',
  (input) => {
    expect(() => decodePolyline(input)).toThrow('Invalid encoded polyline');
  },
);
it('limits input size, coordinate ranges, precision and decoded point count', () => {
  expect(() => decodePolyline('?'.repeat(160001))).toThrow();
  expect(() => decodePolyline('?'.repeat(20002))).toThrow();
  expect(() => decodePolyline(encoded, 5.5 as 5)).toThrow();
  expect(() => decodePolyline(encoded, 4 as 5)).toThrow();
});
it('uses route endpoints, hides the unrelated selected value, and preserves standalone pins', () => {
  const value = { lat: 1, lng: 2 };
  expect(mapMarkerPoints(value, route, false)).toEqual([route[0], route[2]]);
  expect(mapMarkerPoints(undefined, route, false)).toEqual([route[0], route[2]]);
  expect(mapMarkerPoints(value, route, true)).toEqual([]);
  expect(mapMarkerPoints(value, [], false)).toEqual([value]);
  expect(mapMarkerPoints(undefined, [], false)).toEqual([]);
  expect(mapMarkerPoints(value, [route[0], route[1], route[0]], false)).toEqual([route[0]]);
});
it('supports encoded routes across the iframe protocol and rejects malformed payloads', () => {
  expect(
    parseMapIframeConfig({
      options: { provider: 'leaflet' },
      polyline: encoded,
      polylinePrecision: 6,
    }),
  ).toMatchObject({ polyline: encoded, polylinePrecision: 6 });
  expect(() => parseMapIframeConfig({ options: { provider: 'leaflet' }, polyline: '_' })).toThrow();
  expect(() =>
    parseMapIframeConfig({ options: { provider: 'leaflet' }, polylinePrecision: 7 }),
  ).toThrow();
});
