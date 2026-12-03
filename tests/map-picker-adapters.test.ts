// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadMapAdapter } from '../src/lib/components/forms/map-picker-adapters';
import {
  claimGoogleConfiguration,
  loadLeafletCss,
  loadLeafletRuntime,
  loadMapScript,
} from '../src/lib/components/forms/map-picker-loader';
import type {
  MapAdapterConfig,
  MapPickerAdapter,
  MapPoint,
} from '../src/lib/components/forms/map-picker-types';

vi.mock('../src/lib/components/forms/map-picker-loader', () => ({
  loadMapScript: vi.fn(),
  loadLeafletCss: vi.fn(),
  claimGoogleConfiguration: vi.fn(),
  loadLeafletRuntime: vi.fn(),
}));

const route: MapPoint[] = [
  { lat: -6.2, lng: 106.8 },
  { lat: -6.3, lng: 106.9 },
  { lat: -6.4, lng: 107 },
];
const unrelatedValue: MapPoint = { lat: 40, lng: -74 };
const color = '#2563eb';

type MarkerRecord = {
  position: MapPoint;
  title: string;
  attached: boolean;
  node: HTMLElement;
};

type CircleRecord = {
  center?: MapPoint;
  radius?: number;
  options: Record<string, unknown>;
  attached: boolean;
};

function leafletSdk() {
  const markers: MarkerRecord[] = [];
  const circles: CircleRecord[] = [];
  const fitBounds = vi.fn();
  const maps: LeafletMap[] = [];
  class LeafletMap {
    center: MapPoint;
    zoom: number;
    handlers = {
      dragging: { enable: vi.fn(), disable: vi.fn() },
      keyboard: { enable: vi.fn(), disable: vi.fn() },
      boxZoom: { enable: vi.fn(), disable: vi.fn() },
      touchZoom: { enable: vi.fn(), disable: vi.fn() },
      scrollWheelZoom: { enable: vi.fn(), disable: vi.fn() },
      doubleClickZoom: { enable: vi.fn(), disable: vi.fn() },
    };
    dragging = this.handlers.dragging;
    keyboard = this.handlers.keyboard;
    boxZoom = this.handlers.boxZoom;
    touchZoom = this.handlers.touchZoom;
    scrollWheelZoom = this.handlers.scrollWheelZoom;
    doubleClickZoom = this.handlers.doubleClickZoom;
    constructor(_target: HTMLElement, options: { center: MapPoint; zoom: number }) {
      this.center = options.center;
      this.zoom = options.zoom;
      maps.push(this);
    }
    getZoom = vi.fn(() => this.zoom);
    setZoom = vi.fn((zoom: number) => {
      this.zoom = zoom;
    });
    on = vi.fn();
    off = vi.fn();
    remove = vi.fn();
    getCenter = () => this.center;
    panTo = vi.fn((point: MapPoint) => {
      this.center = point;
    });
    fitBounds = fitBounds;
  }
  class Layer {
    addTo() {
      return this;
    }
    remove = vi.fn();
  }
  class Marker extends Layer {
    record: MarkerRecord;
    dragging = { disable: vi.fn() };
    constructor(position: MapPoint, options: { title: string; icon: { html: HTMLElement } }) {
      super();
      this.record = { position, title: options.title, attached: true, node: options.icon.html };
      markers.push(this.record);
    }
    setLatLng(point: MapPoint) {
      this.record.position = point;
    }
    getLatLng = () => this.record.position;
    getElement = () => {
      const element = document.createElement('div');
      element.append(this.record.node);
      return element;
    };
    remove = vi.fn(() => {
      this.record.attached = false;
    });
  }
  class Circle extends Layer {
    record: CircleRecord;
    constructor(center: MapPoint, options: { radius: number } & Record<string, unknown>) {
      super();
      this.record = { center, radius: options.radius, options, attached: false };
      circles.push(this.record);
    }
    addTo() {
      this.record.attached = true;
      return this;
    }
    remove = vi.fn(() => {
      this.record.attached = false;
    });
  }
  class LatLngBounds {
    constructor(public points: MapPoint[]) {}
  }
  const runtime = {
    LeafletMap,
    TileLayer: Layer,
    Marker,
    DivIcon: class {
      html: HTMLElement;
      constructor(options: { html: HTMLElement }) {
        this.html = options.html;
      }
    },
    Polyline: Layer,
    Circle,
    LatLngBounds,
  };
  vi.mocked(loadLeafletRuntime).mockResolvedValue(runtime);
  return { markers, circles, fitBounds, mapInstances: maps };
}

function googleSdk() {
  const markers: MarkerRecord[] = [];
  const circles: CircleRecord[] = [];
  const fitBounds = vi.fn();
  const mapInstances: GoogleMap[] = [];
  class GoogleMap {
    center: MapPoint;
    zoom: number;
    constructor(_target: HTMLElement, options: { center: MapPoint; zoom: number }) {
      this.center = options.center;
      this.zoom = options.zoom;
      mapInstances.push(this);
    }
    setOptions = vi.fn();
    getZoom = vi.fn(() => this.zoom);
    setZoom = vi.fn((zoom: number) => {
      this.zoom = zoom;
    });
    addListener = vi.fn(() => ({ remove: vi.fn() }));
    getCenter = () => ({ toJSON: () => this.center });
    setCenter = vi.fn((point: MapPoint) => {
      this.center = point;
    });
    fitBounds = fitBounds;
  }
  class LatLng {
    constructor(
      private latitude: number,
      private longitude: number,
    ) {}
    toJSON(): MapPoint {
      return { lat: this.latitude, lng: this.longitude };
    }
  }
  abstract class OverlayView {
    abstract firstElementChild: HTMLElement;
    abstract onAdd(): void;
    abstract draw(): void;
    abstract onRemove(): void;
    private attachedMap: GoogleMap | null = null;
    private record?: MarkerRecord;
    private overlayLayer = document.createElement('div');
    getPanes() {
      return this.attachedMap ? { overlayLayer: this.overlayLayer } : undefined;
    }
    getProjection() {
      if (!this.attachedMap) return undefined;
      return {
        fromLatLngToContainerPixel: (point: LatLng) => ({
          x: point.toJSON().lng,
          y: point.toJSON().lat,
        }),
        fromLatLngToDivPixel: (point: LatLng) => {
          const position = point.toJSON();
          if (!this.record) {
            this.record = {
              position,
              title: this.firstElementChild.title,
              attached: true,
              node: this.firstElementChild,
            };
            markers.push(this.record);
          } else {
            this.record.position = position;
          }
          return { x: position.lng, y: position.lat };
        },
      };
    }
    setMap(map: GoogleMap | null) {
      if (this.attachedMap) this.onRemove();
      this.attachedMap = map;
      if (this.record) this.record.attached = map !== null;
      if (map) {
        this.onAdd();
        this.draw();
      }
    }
  }
  class LatLngBounds {
    points: MapPoint[] = [];
    extend(point: MapPoint) {
      this.points.push(point);
    }
    isEmpty = () => this.points.length === 0;
  }
  class Circle {
    record: CircleRecord;
    constructor(
      options: { map: GoogleMap; center: MapPoint; radius: number } & Record<string, unknown>,
    ) {
      this.record = {
        center: options.center,
        radius: options.radius,
        options,
        attached: options.map !== null,
      };
      circles.push(this.record);
    }
    setMap = vi.fn((map: GoogleMap | null) => {
      this.record.attached = map !== null;
    });
  }
  const maps = {
    importLibrary: vi.fn(async () => ({ Map: GoogleMap })),
    OverlayView,
    LatLng,
    Polyline: class {
      record?: CircleRecord;
      constructor(options: { map: GoogleMap; path: MapPoint[] } & Record<string, unknown>) {
        if (options.geodesic) {
          this.record = { options, attached: options.map !== null };
          circles.push(this.record);
        }
      }
      setMap = vi.fn((map: GoogleMap | null) => {
        if (this.record) this.record.attached = map !== null;
      });
    },
    Circle,
    LatLngBounds,
    event: { trigger: vi.fn(), clearInstanceListeners: vi.fn() },
  };
  vi.stubGlobal('google', { maps });
  return { markers, circles, fitBounds, mapInstances };
}

describe.each(['leaflet', 'google'] as const)('%s adapter endpoint markers', (provider) => {
  let sdk: ReturnType<typeof leafletSdk> | ReturnType<typeof googleSdk>;
  let adapters: MapPickerAdapter[];

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(loadLeafletCss).mockResolvedValue(undefined);
    vi.mocked(loadMapScript).mockResolvedValue(undefined);
    adapters = [];
    sdk = provider === 'leaflet' ? leafletSdk() : googleSdk();
  });

  afterEach(() => {
    for (const adapter of adapters) adapter.destroy();
    vi.unstubAllGlobals();
  });

  async function create(overrides: Partial<MapAdapterConfig> = {}) {
    const adapter = await loadMapAdapter({
      target: document.createElement('div'),
      options:
        provider === 'leaflet'
          ? { provider, nonce: 'test-nonce' }
          : { provider, apiKey: 'test-key' },
      center: route[1],
      zoom: 12,
      value: route[1],
      polyline: route,
      editable: false,
      color,
      onpick: vi.fn(),
      ...overrides,
    });
    adapters.push(adapter);
    return adapter;
  }

  function expectEndpoints() {
    expect(sdk.markers).toHaveLength(2);
    expect(sdk.markers).toEqual([
      expect.objectContaining({ position: route[0], title: 'Route start', attached: true }),
      expect.objectContaining({ position: route[2], title: 'Route end', attached: true }),
    ]);
  }

  function expectDisabled(disabled: boolean, calls: number) {
    const map = sdk.mapInstances[0];
    if ('handlers' in map) {
      for (const handler of Object.values(map.handlers)) {
        expect(disabled ? handler.disable : handler.enable).toHaveBeenCalledTimes(calls);
      }
    } else {
      expect(map.setOptions).toHaveBeenCalledTimes(calls);
      expect(map.setOptions).toHaveBeenLastCalledWith({
        gestureHandling: disabled ? 'none' : 'auto',
        keyboardShortcuts: !disabled,
        disableDoubleClickZoom: disabled,
      });
    }
  }

  it.each([undefined, false, true])(
    'applies initial disabled=%s and keeps programmatic zoom operable',
    async (disabled) => {
      const adapter = await create(disabled === undefined ? {} : { disabled });
      expect(adapter.setDisabled).toBeTypeOf('function');
      expect(sdk.mapInstances).toHaveLength(1);
      const map = sdk.mapInstances[0];
      expectDisabled(disabled ?? false, 1);
      if ('handlers' in map) {
        for (const handler of Object.values(map.handlers)) {
          expect(disabled ? handler.enable : handler.disable).not.toHaveBeenCalled();
        }
      }
      adapter.zoomBy(1);
      adapter.zoomBy(-2);
      expect(map.getZoom).toHaveBeenCalledTimes(2);
      expect(map.setZoom.mock.calls).toEqual([[13], [11]]);
      expect(map.getZoom()).toBe(11);
      expect(sdk.mapInstances).toEqual([map]);
      expectEndpoints();
    },
  );

  it.each([false, true])(
    'toggles initially disabled=%s without remounting or blocking zoomBy',
    async (disabled) => {
      const adapter = await create({ disabled });
      const map = sdk.mapInstances[0];
      const originalMarkers = [...sdk.markers];
      adapter.setDisabled!(!disabled);
      expectDisabled(!disabled, 'handlers' in map ? 1 : 2);
      adapter.zoomBy(2);
      expect(map.setZoom).toHaveBeenLastCalledWith(14);
      adapter.setDisabled!(disabled);
      expectDisabled(disabled, 'handlers' in map ? 2 : 3);
      adapter.zoomBy(-1);
      expect(map.setZoom).toHaveBeenLastCalledWith(13);
      expect(map.getZoom()).toBe(13);
      expect(sdk.mapInstances).toHaveLength(1);
      expect(sdk.mapInstances[0]).toBe(map);
      expect(sdk.markers).toEqual(originalMarkers);
      expectEndpoints();
      if ('handlers' in map) {
        expect(map.remove).not.toHaveBeenCalled();
      }
    },
  );

  it('creates exactly two readonly route endpoints, not a marker at the middle value', async () => {
    await create();
    expectEndpoints();
    if (provider === 'leaflet') {
      expect(loadLeafletRuntime).toHaveBeenCalledWith('test-nonce');
      expect(loadLeafletCss).toHaveBeenCalledWith('test-nonce');
    } else {
      expect(claimGoogleConfiguration).toHaveBeenCalledWith(
        JSON.stringify(['test-key', undefined, undefined]),
      );
    }
    expect(loadMapScript).not.toHaveBeenCalled();
  });

  it('creates the same two readonly endpoints without a selected value', async () => {
    await create({ value: undefined });
    expectEndpoints();
  });

  it('clears existing endpoint markers when switching to an editable center pin', async () => {
    const adapter = await create();
    expectEndpoints();
    adapter.update(route[1], route, true, color, true);
    expect(sdk.markers).toHaveLength(2);
    expect(sdk.markers.every((marker) => !marker.attached)).toBe(true);
  });

  it('falls back to a single selected-location marker when there is no route', async () => {
    await create({ polyline: [], value: unrelatedValue });
    expect(sdk.markers).toEqual([
      expect.objectContaining({
        position: unrelatedValue,
        title: 'Selected location',
        attached: true,
      }),
    ]);
  });

  it('colors the route start green and end red rather than the primary color', async () => {
    await create();
    expect(sdk.markers.map((marker) => marker.node.style.backgroundColor)).toEqual([
      'rgb(21, 128, 61)',
      'rgb(180, 35, 24)',
    ]);
  });

  it('restores the primary color on the reused selected marker after leaving a route', async () => {
    const adapter = await create();
    const start = sdk.markers[0];
    adapter.update(unrelatedValue, [], false, color, false);
    expect(sdk.markers.filter((marker) => marker.attached)).toEqual([start]);
    expect(start.position).toEqual(unrelatedValue);
    expect(start.node.style.backgroundColor).toBe('rgb(37, 99, 235)');
    expect(sdk.markers[1].attached).toBe(false);
  });

  it('fits only the full route, excluding an unrelated selected value', async () => {
    const adapter = await create({ polyline: [], value: unrelatedValue });
    adapter.update(unrelatedValue, route, false, color, false);
    adapter.fit();
    expect(sdk.fitBounds).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ points: route }),
      provider === 'leaflet' ? { padding: [24, 24], maxZoom: 16 } : 24,
    );
    expect(sdk.fitBounds.mock.calls[0][0].points).not.toContainEqual(unrelatedValue);
    expect(sdk.markers).toHaveLength(2);
    expect(sdk.markers.map((marker) => marker.position)).toEqual([route[0], route[2]]);
    expect(sdk.markers.every((marker) => marker.attached)).toBe(true);
    expect(sdk.markers.map((marker) => marker.node.style.backgroundColor)).toEqual([
      'rgb(21, 128, 61)',
      'rgb(180, 35, 24)',
    ]);
  });

  function expectCircle(circle: CircleRecord, center: MapPoint, radius: number) {
    expect(circle.attached).toBe(true);
    if (provider === 'leaflet') {
      expect(circle).toMatchObject({ center, radius });
      expect(circle.options).toEqual({
        radius,
        color: '#b42318',
        weight: 2,
        dashArray: '6 6',
        fill: false,
        fillOpacity: 0,
        interactive: false,
      });
    } else {
      const path = circle.options.path as MapPoint[];
      expect(circle.options).toEqual({
        map: expect.any(Object),
        path: expect.any(Array),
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
      });
      expect(path).toHaveLength(361);
      expect(path.at(-1)).toEqual(path[0]);
      for (const point of path) {
        const radians = Math.PI / 180;
        const a =
          Math.sin(((point.lat - center.lat) * radians) / 2) ** 2 +
          Math.cos(center.lat * radians) *
            Math.cos(point.lat * radians) *
            Math.sin(((point.lng - center.lng) * radians) / 2) ** 2;
        const distance = 2 * 6371008.8 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        expect(distance).toBeCloseTo(radius, 5);
      }
    }
  }

  it('does not create a circle without a configured boundary', async () => {
    await create();
    expect(sdk.circles).toHaveLength(0);
  });

  it('creates a red dashed unfilled boundary at its own center with the radius in meters', async () => {
    await create({ boundary: { center: unrelatedValue, radius: 1250 } });
    expect(sdk.circles).toHaveLength(1);
    expectCircle(sdk.circles[0], unrelatedValue, 1250);
  });

  it('replaces the boundary when its center and radius change while keeping it red', async () => {
    const adapter = await create({ boundary: { center: unrelatedValue, radius: 1250 } });
    adapter.setBoundary!({ center: route[0], radius: 2750 }, '#dc2626');
    expect(sdk.circles).toHaveLength(2);
    expect(sdk.circles[0].attached).toBe(false);
    expectCircle(sdk.circles[1], route[0], 2750);
  });

  it('removes a boundary without creating another circle and can add one again', async () => {
    const adapter = await create({ boundary: { center: unrelatedValue, radius: 1250 } });
    adapter.setBoundary!(undefined, color);
    expect(sdk.circles).toHaveLength(1);
    expect(sdk.circles[0].attached).toBe(false);
    adapter.setBoundary!(undefined, color);
    expect(sdk.circles).toHaveLength(1);
    adapter.setBoundary!({ center: route[2], radius: 500 }, color);
    expect(sdk.circles).toHaveLength(2);
    expectCircle(sdk.circles[1], route[2], 500);
  });

  it('detaches the current boundary circle on destroy after replacing an old circle', async () => {
    const adapter = await create({ boundary: { center: unrelatedValue, radius: 1250 } });
    adapter.setBoundary!({ center: route[0], radius: 500 }, color);
    expect(sdk.circles.map((circle) => circle.attached)).toEqual([false, true]);
    adapter.destroy();
    adapters = [];
    expect(sdk.circles).toHaveLength(2);
    expect(sdk.circles.every((circle) => !circle.attached)).toBe(true);
  });

  if (provider === 'google') {
    it('detaches every Google endpoint marker on destroy', async () => {
      const adapter = await create();
      expectEndpoints();
      adapter.destroy();
      adapters = [];
      expect(sdk.markers).toHaveLength(2);
      expect(sdk.markers.every((marker) => !marker.attached)).toBe(true);
    });
  }
});
