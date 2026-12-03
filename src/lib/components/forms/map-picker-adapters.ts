import { createBoundaryMask } from './map-boundary-mask';
import { mapBoundaryOutline } from './map-boundary';
import { mapMarkerPoints } from './map-polyline';
import type { MapAdapterConfig, MapPickerAdapter, MapPoint } from './map-picker-types';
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
  const mask = createBoundaryMask(c.target);
  const drawMask = () => mask.draw((point) => map.latLngToContainerPoint?.(point));
  map.on('move zoom resize viewreset', drawMask);
  let markers: any[] = [];
  let editable = c.editable;
  let line: any;
  let boundaryCircle: any;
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
      setDisabled(disabled) {
        for (const handler of [
          map.dragging,
          map.keyboard,
          map.boxZoom,
          map.touchZoom,
          map.scrollWheelZoom,
          map.doubleClickZoom,
        ]) {
          if (disabled) handler?.disable();
          else handler?.enable();
        }
      },
      setBoundary(boundary) {
        mask.setBoundary(boundary);
        drawMask();
        boundaryCircle?.remove();
        boundaryCircle = boundary
          ? new L.Circle(boundary.center, {
              radius: boundary.radius,
              color: '#b42318',
              weight: 2,
              dashArray: '6 6',
              fill: false,
              fillOpacity: 0,
              interactive: false,
            }).addTo(map)
          : undefined;
      },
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
          const pinColor = points.length > 1 ? (index === 0 ? '#15803d' : '#b42318') : color;
          let marker = markers[index];
          if (!marker) {
            marker = new L.Marker(position, {
              draggable: false,
              icon: new L.DivIcon({
                html: markerNode(pinColor),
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
          if (element) element.style.backgroundColor = pinColor;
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
        boundaryCircle?.remove();
        mask.destroy();
        map.off('move zoom resize viewreset', drawMask);
        map.off('moveend', pick);
        map.remove();
      },
    };
    const update = adapter.update;
    adapter.update = (value, points, enabled, color, fixed) => {
      c.polyline = points;
      update(value, points, enabled, color, fixed);
    };
    adapter.setDisabled?.(c.disabled ?? false);
    adapter.setBoundary?.(c.boundary, c.color);
    adapter.update(c.value, c.polyline, c.editable, c.color, c.centerPin);
    return adapter;
  } catch (error) {
    mask.destroy();
    map.remove();
    throw error;
  }
}
async function google(c: MapAdapterConfig): Promise<MapPickerAdapter> {
  const options = c.options as Extract<MapAdapterConfig['options'], { provider: 'google' }>;
  if (!options.apiKey?.trim()) throw new Error('Google Maps requires apiKey.');
  const configuration = JSON.stringify([options.apiKey, options.language, options.region]);
  claimGoogleConfiguration(configuration);
  if (!sdk().google?.maps?.importLibrary) {
    const query = new URLSearchParams({
      key: options.apiKey,
      v: 'weekly',
      loading: 'async',
    });
    if (options.language) query.set('language', options.language);
    if (options.region) query.set('region', options.region);
    await loadMapScript(`https://maps.googleapis.com/maps/api/js?${query}`, options.nonce);
  }
  const maps = sdk().google.maps;
  const { Map } = await maps.importLibrary('maps');
  // OverlayView works with ordinary API-key maps; Advanced Markers require a map ID.
  class MapPin extends maps.OverlayView {
    firstElementChild: HTMLElement;
    private point: MapPoint;
    constructor(options: { map: any; position: MapPoint; title: string }) {
      super();
      this.point = options.position;
      this.firstElementChild = markerNode('#101010');
      this.firstElementChild.title = options.title;
      this.firstElementChild.setAttribute('role', 'img');
      this.firstElementChild.setAttribute('aria-label', options.title);
      this.firstElementChild.style.position = 'absolute';
      this.firstElementChild.style.transform = 'translate(-50%, -50%)';
      this.setMap(options.map);
    }
    onAdd() {
      this.getPanes()?.overlayLayer.append(this.firstElementChild);
    }
    draw() {
      const pixel = this.getProjection()?.fromLatLngToDivPixel(
        new maps.LatLng(this.point.lat, this.point.lng),
      );
      if (pixel) {
        this.firstElementChild.style.left = `${pixel.x}px`;
        this.firstElementChild.style.top = `${pixel.y}px`;
      }
    }
    onRemove() {
      this.firstElementChild.remove();
    }
    set position(point: MapPoint) {
      this.point = point;
      this.draw();
    }
    set map(map: any) {
      this.setMap(map);
    }
    append(node: HTMLElement) {
      this.firstElementChild.style.backgroundColor = node.style.backgroundColor;
    }
  }
  const map = new Map(c.target, {
    center: c.center,
    zoom: c.zoom,
    disableDefaultUI: true,
    keyboardShortcuts: true,
  });
  const mask = createBoundaryMask(c.target);
  class BoundaryProjection extends maps.OverlayView {
    onAdd() {}
    onRemove() {
      mask.destroy();
    }
    draw() {
      const projection = this.getProjection();
      if (projection)
        mask.draw((point) =>
          projection.fromLatLngToContainerPixel(new maps.LatLng(point.lat, point.lng)),
        );
    }
  }
  const boundaryProjection = new BoundaryProjection();
  boundaryProjection.setMap(map);
  let markers: any[] = [];
  let line: any;
  let boundaryCircle: any;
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
    setDisabled(disabled) {
      map.setOptions({
        gestureHandling: disabled ? 'none' : 'auto',
        keyboardShortcuts: !disabled,
        disableDoubleClickZoom: disabled,
      });
    },
    setBoundary(boundary) {
      mask.setBoundary(boundary);
      boundaryProjection.draw();
      boundaryCircle?.setMap(null);
      boundaryCircle = boundary
        ? new maps.Polyline({
            map,
            path: mapBoundaryOutline(boundary),
            geodesic: true,
            strokeOpacity: 0,
            strokeColor: '#b42318',
            strokeWeight: 2,
            icons: [
              {
                icon: {
                  path: 'M 0,-1 0,1',
                  strokeOpacity: 1,
                  strokeColor: '#b42318',
                  strokeWeight: 2,
                  scale: 3,
                },
                offset: '0',
                repeat: '12px',
              },
            ],
            clickable: false,
          })
        : undefined;
    },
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
        const pinColor = points.length > 1 ? (index === 0 ? '#15803d' : '#b42318') : color;
        let marker = markers[index];
        if (!marker) {
          marker = new MapPin({
            map,
            position,
            title:
              points.length > 1 ? (index === 0 ? 'Route start' : 'Route end') : 'Selected location',
          });
          marker.append(markerNode(pinColor));
          markers.push(marker);
        }
        marker.position = position;
        if (marker.firstElementChild) marker.firstElementChild.style.backgroundColor = pinColor;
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
      boundaryProjection.setMap(null);
      mask.destroy();
      boundaryCircle?.setMap(null);
      idle.remove();
      for (const marker of markers) marker.map = null;
      line?.setMap(null);
      maps.event.clearInstanceListeners(map);
      c.target.replaceChildren();
    },
  };
  try {
    adapter.setDisabled?.(c.disabled ?? false);
    adapter.setBoundary?.(c.boundary, c.color);
    adapter.update(c.value, c.polyline, c.editable, c.color, c.centerPin);
    return adapter;
  } catch (error) {
    adapter.destroy();
    throw error;
  }
}
