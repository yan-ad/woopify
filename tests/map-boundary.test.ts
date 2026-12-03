import { expect, it } from 'vitest';
import { validateMapBoundary, withinMapBoundary } from '../src/lib/components/forms/map-boundary';
import { parseMapIframeConfig } from '../src/lib/embeds/map-picker-iframe-protocol';
it('checks circle radius in meters including its edge and antimeridian', () => {
  const boundary = { center: { lat: 0, lng: 0 }, radius: 1000 };
  expect(withinMapBoundary(boundary.center, boundary)).toBe(true);
  expect(withinMapBoundary({ lat: 0.005, lng: 0 }, boundary)).toBe(true);
  expect(withinMapBoundary({ lat: 0.02, lng: 0 }, boundary)).toBe(false);
  expect(withinMapBoundary({ lat: ((1000 / 6371008.8) * 180) / Math.PI, lng: 0 }, boundary)).toBe(
    true,
  );
  expect(
    withinMapBoundary({ lat: 0, lng: -179.999 }, { center: { lat: 0, lng: 179.999 }, radius: 300 }),
  ).toBe(true);
});
it('rejects malformed boundaries in the public iframe contract', () => {
  for (const boundary of [
    null,
    {},
    { center: { lat: 91, lng: 0 }, radius: 10 },
    { center: { lat: 0, lng: 0 }, radius: 0 },
    { center: { lat: 0, lng: 0 }, radius: NaN },
    { center: { lat: 0, lng: 0 }, radius: -10 },
  ]) {
    expect(() => validateMapBoundary(boundary)).toThrow();
    expect(() => parseMapIframeConfig({ options: { provider: 'leaflet' }, boundary })).toThrow();
  }
  const boundary = { center: { lat: -6.2, lng: 106.8 }, radius: 5000 };
  expect(parseMapIframeConfig({ options: { provider: 'leaflet' }, boundary }).boundary).toEqual(
    boundary,
  );
});
