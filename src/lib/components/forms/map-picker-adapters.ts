import { mapMarkerPoints } from './map-polyline';
import type { MapAdapterConfig, MapPickerAdapter } from './map-picker-types';
import {
  loadMapScript,
  loadLeafletCss,
  claimGoogleConfiguration,
  loadLeafletRuntime,
} from './map-picker-loader';
const sdk = () => window as unknown as { L?: any; google?: any };
function markerNode(color: string) {
  const marker = document.createElement('div');
  marker.style.cssText =
    'width:24px;height:24px;border:3px solid white;border-radius:50%;box-shadow:0 1px 6px #0006;box-sizing:border-box;';
  marker.style.backgroundColor = color;
  return marker;
}
export async function loadMapAdapter(config: MapAdapterConfig): Promise<MapPickerAdapter> {
  if (config.options.provider === 'leaflet') return leaflet(config);
  return google(config);
}
async function leaflet(c: MapAdapterConfig): Promise<MapPickerAdapter> {
  const [, L] = await Promise.all([
    loadLeafletCss(c.options.nonce),
    loadLeafletRuntime(c.options.nonce),
  ]);
  const options = c.options as Extract<MapAdapterConfig['options'], { provider: 'leaflet' }>;
  const map = new L.LeafletMap(c.target, { zoomControl: false, center: c.center, zoom: c.zoom });
  let markers: any[] = [];
  let editable = c.editable;
  let line: any;
  let centerPin = c.centerPin ?? c.editable;
  const pick = () => {
    if (editable && centerPin) {
      const point = map.getCenter();
      c.onpick({ lat: point.lat, lng: point.lng });
    }
  };
  try {
    new L.TileLayer(options.tileUrl ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        options.attribution ??
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    map.on('moveend', pick);
    const adapter: MapPickerAdapter = {
      update(value, points, enabled, color, fixed = enabled) {
        editable = enabled;
        centerPin = fixed;
        if (fixed && value) {
          const current = map.getCenter();
          if (Math.abs(current.lat - value.lat) > 1e-8 || Math.abs(current.lng - value.lng) > 1e-8)
            map.panTo(value, { animate: false });
        }
        const positions = mapMarkerPoints(value, points, centerPin);
        while (markers.length > positions.length) markers.pop().remove();
        positions.forEach((position, index) => {
          let marker = markers[index];
          if (!marker) {
            marker = new L.Marker(position, {
              draggable: false,
              icon: new L.DivIcon({
                html: markerNode(color),
                className: 'woopify-map-marker',
                iconSize: [24, 24],
                iconAnchor: [12, 12],
              }),
              title:
                points.length > 1
                  ? index === 0
                    ? 'Route start'
                    : 'Route end'
                  : 'Selected location',
            }).addTo(map);
            markers.push(marker);
          }
          marker.setLatLng(position);
          marker.dragging?.disable();
          const element = marker.getElement()?.firstElementChild as HTMLElement | undefined;
          if (element) element.style.backgroundColor = color;
        });
        if (line) line.remove();
        line =
          points.length > 1
            ? new L.Polyline(points, { color, weight: 3, interactive: false }).addTo(map)
            : undefined;
      },
      setView(point, zoom) {
        map.setView(point, zoom);
      },
      zoomBy(delta) {
        map.setZoom(map.getZoom() + delta);
      },
      fit() {
        const points = [...c.polyline];
        if (points.length < 2) points.push(...markers.map((marker) => marker.getLatLng()));
        if (points.length)
          map.fitBounds(new L.LatLngBounds(points), { padding: [24, 24], maxZoom: 16 });
      },
      resize() {
        map.invalidateSize();
      },
      destroy() {
        map.off('moveend', pick);
        map.remove();
      },
    };
    const update = adapter.update;
    adapter.update = (value, points, enabled, color, fixed) => {
      c.polyline = points;
      update(value, points, enabled, color, fixed);
    };
    adapter.update(c.value, c.polyline, c.editable, c.color, c.centerPin);
    return adapter;
  } catch (error) {
    map.remove();
    throw error;
  }
}
async function google(c: MapAdapterConfig): Promise<MapPickerAdapter> {
  const options = c.options as Extract<MapAdapterConfig['options'], { provider: 'google' }>;
  if (!options.apiKey?.trim() || !options.mapId?.trim())
    throw new Error('Google Maps requires apiKey and mapId.');
  const configuration = JSON.stringify([options.apiKey, options.language, options.region]);
  claimGoogleConfiguration(configuration);
  if (!sdk().google?.maps?.importLibrary) {
    const query = new URLSearchParams({
      key: options.apiKey,
      v: 'weekly',
      loading: 'async',
      libraries: 'marker',
    });
    if (options.language) query.set('language', options.language);
    if (options.region) query.set('region', options.region);
    await loadMapScript(`https://maps.googleapis.com/maps/api/js?${query}`, options.nonce);
  }
  const maps = sdk().google.maps;
  const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([
    maps.importLibrary('maps'),
    maps.importLibrary('marker'),
  ]);
  const map = new Map(c.target, {
    center: c.center,
    zoom: c.zoom,
    mapId: options.mapId,
    disableDefaultUI: true,
    keyboardShortcuts: true,
  });
  let markers: any[] = [];
  let line: any;
  let editable = c.editable;
  let currentValue = c.value,
    currentLine = c.polyline;
  let centerPin = c.centerPin ?? c.editable;
  const idle = map.addListener('idle', () => {
    if (!editable || !centerPin) return;
    const point = map.getCenter()?.toJSON();
    if (
      point &&
      (!currentValue ||
        Math.abs(point.lat - currentValue.lat) > 1e-8 ||
        Math.abs(point.lng - currentValue.lng) > 1e-8)
    )
      c.onpick(point);
  });
  const adapter: MapPickerAdapter = {
    update(value, points, enabled, color, fixed = enabled) {
      editable = enabled;
      centerPin = fixed;
      if (fixed && value) {
        const current = map.getCenter()?.toJSON();
        if (
          !current ||
          Math.abs(current.lat - value.lat) > 1e-8 ||
          Math.abs(current.lng - value.lng) > 1e-8
        )
          map.setCenter(value);
      }
      currentValue = value;
      currentLine = points;
      const positions = mapMarkerPoints(value, points, centerPin);
      while (markers.length > positions.length) markers.pop().map = null;
      positions.forEach((position, index) => {
        let marker = markers[index];
        if (!marker) {
          marker = new AdvancedMarkerElement({
            map,
            position,
            gmpDraggable: false,
            title:
              points.length > 1 ? (index === 0 ? 'Route start' : 'Route end') : 'Selected location',
          });
          marker.append(markerNode(color));
          markers.push(marker);
        }
        marker.position = position;
        marker.gmpDraggable = false;
        if (marker.firstElementChild) marker.firstElementChild.style.backgroundColor = color;
      });
      line?.setMap(null);
      line =
        points.length > 1
          ? new maps.Polyline({
              map,
              path: points,
              strokeColor: color,
              strokeWeight: 3,
              clickable: false,
            })
          : undefined;
    },
    setView(point, zoom) {
      map.setCenter(point);
      map.setZoom(zoom);
    },
    zoomBy(delta) {
      map.setZoom((map.getZoom() ?? c.zoom) + delta);
    },
    fit() {
      const bounds = new maps.LatLngBounds();
      for (const point of currentLine.length > 1 ? currentLine : currentValue ? [currentValue] : [])
        bounds.extend(point);
      if (!bounds.isEmpty()) map.fitBounds(bounds, 24);
    },
    resize() {
      maps.event.trigger(map, 'resize');
    },
    destroy() {
      idle.remove();
      for (const marker of markers) marker.map = null;
      line?.setMap(null);
      maps.event.clearInstanceListeners(map);
      c.target.replaceChildren();
    },
  };
  try {
    adapter.update(c.value, c.polyline, c.editable, c.color, c.centerPin);
    return adapter;
  } catch (error) {
    adapter.destroy();
    throw error;
  }
}
