import type { MapBoundary } from './map-boundary';
import type { MapPolyline } from './map-polyline';
import type { BaseProps } from './props';
export interface MapPoint {
  lat: number;
  lng: number;
}
export type MapPickerOptions =
  | {
      provider: 'leaflet';
      tileUrl?: string;
      attribution?: string;
      nonce?: string;
    }
  | {
      provider: 'google';
      apiKey: string;
      language?: string;
      region?: string;
      nonce?: string;
    };
export interface MapAdapterConfig {
  target: HTMLElement;
  options: MapPickerOptions;
  center: MapPoint;
  zoom: number;
  value?: MapPoint;
  polyline: MapPoint[];
  editable: boolean;
  disabled?: boolean;
  centerPin?: boolean;
  boundary?: MapBoundary;
  color: string;
  onpick: (point: MapPoint) => void;
}
export interface MapPickerAdapter {
  update: (
    value: MapPoint | undefined,
    polyline: MapPoint[],
    editable: boolean,
    color: string,
    centerPin?: boolean,
  ) => void;
  setDisabled?: (disabled: boolean) => void;
  setBoundary?: (boundary: MapBoundary | undefined, color: string) => void;
  setView: (point: MapPoint, zoom: number) => void;
  zoomBy: (delta: number) => void;
  fit: () => void;
  resize: () => void;
  destroy: () => void;
}
export interface MapPickerProps extends BaseProps {
  options: MapPickerOptions;
  boundary?: MapBoundary;
  mode?: 'readonly' | 'editable';
  value?: MapPoint;
  center?: MapPoint;
  zoom?: number;
  polyline?: MapPolyline;
  polylinePrecision?: 5 | 6;
  height?: number;
  onchange?: (point: MapPoint) => void;
  onready?: () => void;
  onerror?: (error: Error) => void;
  loadingLabel?: string;
  errorLabel?: string;
  zoomInLabel?: string;
  zoomOutLabel?: string;
  recenterLabel?: string;
  fitLabel?: string;
  /** Inject an app-owned SDK/adapter instead of the default CDN loaders. */
  loadAdapter?: (config: MapAdapterConfig) => Promise<MapPickerAdapter>;
}
export function validMapPoint(point: MapPoint): boolean {
  return (
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lat) <= 90 &&
    Math.abs(point.lng) <= 180
  );
}
