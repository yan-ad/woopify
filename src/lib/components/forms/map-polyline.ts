import { validMapPoint, type MapPoint } from './map-picker-types';
export type MapPolyline = MapPoint[] | string;
/** Decode Google's encoded polyline format (precision 5 or 6), without an SDK. */
export function decodePolyline(encoded: string, precision: 5 | 6 = 5): MapPoint[] {
  if (
    typeof encoded !== 'string' ||
    encoded.length > 160000 ||
    (precision !== 5 && precision !== 6)
  )
    throw new Error('Invalid encoded polyline');
  const points: MapPoint[] = [];
  let offset = 0,
    lat = 0,
    lng = 0;
  function delta() {
    let result = 0,
      shift = 0,
      byte: number;
    do {
      if (offset >= encoded.length || shift > 30) throw new Error('Invalid encoded polyline');
      byte = encoded.charCodeAt(offset++) - 63;
      if (byte < 0 || byte > 63) throw new Error('Invalid encoded polyline');
      result += (byte & 31) * 2 ** shift;
      shift += 5;
    } while (byte >= 32);
    return result % 2 ? -(Math.floor(result / 2) + 1) : result / 2;
  }
  while (offset < encoded.length) {
    lat += delta();
    lng += delta();
    const point = { lat: lat / 10 ** precision, lng: lng / 10 ** precision };
    if (!validMapPoint(point) || points.length >= 10000)
      throw new Error('Invalid encoded polyline');
    points.push(point);
  }
  return points;
}
export function resolveMapPolyline(polyline: MapPolyline, precision: 5 | 6 = 5): MapPoint[] {
  return typeof polyline === 'string'
    ? decodePolyline(polyline, precision)
    : polyline.filter(validMapPoint);
}
/** Route endpoints take precedence over a standalone value. Closed routes use one shared pin. */
export function mapMarkerPoints(
  value: MapPoint | undefined,
  points: MapPoint[],
  centerPin: boolean,
): MapPoint[] {
  if (centerPin) return [];
  if (points.length > 1) {
    const start = points[0],
      end = points[points.length - 1];
    return start.lat === end.lat && start.lng === end.lng ? [start] : [start, end];
  }
  return value ? [value] : [];
}
