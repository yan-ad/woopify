import { validMapPoint, type MapPoint } from './map-picker-types';
export interface MapBoundary { center: MapPoint; /** Radius in meters. */ radius: number; }
export function validateMapBoundary(value: unknown): MapBoundary {
  const boundary = value as MapBoundary | undefined;
  if (!boundary || !boundary.center || !validMapPoint(boundary.center) || !Number.isFinite(boundary.radius) || boundary.radius <= 0 || boundary.radius > 20015000) throw new Error('Invalid map boundary');
  return { center: { lat: boundary.center.lat, lng: boundary.center.lng }, radius: boundary.radius };
}
/** Great-circle distance, including antimeridian crossings; edge points are allowed. */
export function withinMapBoundary(point: MapPoint, boundary?: MapBoundary): boolean {
  if (!validMapPoint(point)) return false;
  if (!boundary) return true;
  const radians = Math.PI / 180;
  const dlat = (point.lat - boundary.center.lat) * radians;
  const dlng = (point.lng - boundary.center.lng) * radians;
  const a = Math.sin(dlat / 2) ** 2 + Math.cos(point.lat * radians) * Math.cos(boundary.center.lat * radians) * Math.sin(dlng / 2) ** 2;
  const distance = 6371008.8 * 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)));
  return distance <= boundary.radius + 0.000001;
}
