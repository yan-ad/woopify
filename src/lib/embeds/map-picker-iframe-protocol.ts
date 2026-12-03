import { validateMapBoundary, type MapBoundary } from '../components/forms/map-boundary';
import { decodePolyline, type MapPolyline } from '../components/forms/map-polyline';
import {
  validMapPoint,
  type MapPoint,
  type MapPickerOptions,
} from '../components/forms/map-picker-types';

export const mapIframeChannel = 'woopify-map-picker-v1';
export interface MapPickerIframeConfig {
  options: MapPickerOptions;
  boundary?: MapBoundary;
  value?: MapPoint;
  center?: MapPoint;
  zoom?: number;
  mode?: 'editable' | 'readonly';
  readOnly?: boolean;
  disabled?: boolean;
  polyline?: MapPolyline;
  polylinePrecision?: 5 | 6;
  primaryColor?: string;
}
export function isMapPoint(value: unknown): value is MapPoint {
  return !!value && typeof value === 'object' && validMapPoint(value as MapPoint);
}
export function sameOrigin(candidate: string, trusted: string): boolean {
  try {
    const a = new URL(candidate);
    const b = new URL(trusted);
    return a.origin !== 'null' && a.origin === b.origin;
  } catch {
    return false;
  }
}
/** Reconstruct only known, cloneable properties; never spread message data into Svelte props. */
export function parseMapIframeConfig(input: unknown): MapPickerIframeConfig {
  if (!input || typeof input !== 'object') throw new Error('Invalid map configuration');
  const data = input as Record<string, unknown>;
  const raw = data.options as Record<string, unknown> | undefined;
  if (!raw || (raw.provider !== 'leaflet' && raw.provider !== 'google'))
    throw new Error('Invalid map provider');
  const options: MapPickerOptions =
    raw.provider === 'leaflet'
      ? { provider: 'leaflet' }
      : { provider: 'google', apiKey: String(raw.apiKey ?? '') };
  if (options.provider === 'google' && !options.apiKey)
    throw new Error('Google Maps requires apiKey');
  const keys =
    options.provider === 'leaflet'
      ? ['tileUrl', 'attribution', 'nonce']
      : ['language', 'region', 'nonce'];
  for (const key of keys) {
    if (raw[key] !== undefined) {
      if (typeof raw[key] !== 'string') throw new Error('Invalid provider option');
      Object.assign(options, { [key]: raw[key] });
    }
  }
  const config: MapPickerIframeConfig = { options };
  if (data.boundary !== undefined) config.boundary = validateMapBoundary(data.boundary);
  for (const key of ['value', 'center'] as const) {
    if (data[key] !== undefined) {
      if (!isMapPoint(data[key])) throw new Error('Invalid coordinates');
      config[key] = { lat: data[key].lat, lng: data[key].lng };
    }
  }
  if (data.zoom !== undefined) {
    if (
      typeof data.zoom !== 'number' ||
      !Number.isFinite(data.zoom) ||
      data.zoom < 0 ||
      data.zoom > 22
    )
      throw new Error('Invalid map zoom');
    config.zoom = data.zoom;
  }
  if (data.mode !== undefined) {
    if (data.mode !== 'readonly' && data.mode !== 'editable') throw new Error('Invalid map mode');
    config.mode = data.mode;
  }
  for (const key of ['readOnly', 'disabled'] as const) {
    if (data[key] !== undefined) {
      if (typeof data[key] !== 'boolean') throw new Error('Invalid map state');
      config[key] = data[key];
    }
  }
  if (data.polylinePrecision !== undefined) {
    if (data.polylinePrecision !== 5 && data.polylinePrecision !== 6)
      throw new Error('Invalid polyline precision');
    config.polylinePrecision = data.polylinePrecision;
  }
  if (typeof data.polyline === 'string') {
    decodePolyline(data.polyline, config.polylinePrecision);
    config.polyline = data.polyline;
  } else if (data.polyline !== undefined) {
    if (
      !Array.isArray(data.polyline) ||
      data.polyline.length > 10000 ||
      !data.polyline.every(isMapPoint)
    )
      throw new Error('Invalid map route');
    config.polyline = data.polyline.map(({ lat, lng }) => ({ lat, lng }));
  }
  if (data.primaryColor !== undefined) {
    if (typeof data.primaryColor !== 'string' || !/^#[\da-f]{6}$/i.test(data.primaryColor))
      throw new Error('Use a six-digit hex primaryColor');
    config.primaryColor = data.primaryColor;
  }
  return config;
}
