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
};

function leafletSdk() {
  const markers: MarkerRecord[] = [];
  const fitBounds = vi.fn();
  class LeafletMap {
    center: MapPoint;
    constructor(_target: HTMLElement, options: { center: MapPoint }) {
      this.center = options.center;
    }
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
    constructor(position: MapPoint, options: { title: string }) {
      super();
      this.record = { position, title: options.title, attached: true };
      markers.push(this.record);
    }
    setLatLng(point: MapPoint) {
      this.record.position = point;
    }
    getLatLng = () => this.record.position;
    getElement = () => undefined;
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
    DivIcon: class {},
    Polyline: Layer,
    LatLngBounds,
  };
  vi.mocked(loadLeafletRuntime).mockResolvedValue(runtime);
  return { markers, fitBounds };
}

function googleSdk() {
  const markers: MarkerRecord[] = [];
  const fitBounds = vi.fn();
  class GoogleMap {
    center: MapPoint;
    constructor(_target: HTMLElement, options: { center: MapPoint }) {
      this.center = options.center;
    }
    addListener = vi.fn(() => ({ remove: vi.fn() }));
    getCenter = () => ({ toJSON: () => this.center });
    setCenter = vi.fn((point: MapPoint) => {
      this.center = point;
    });
    fitBounds = fitBounds;
  }
  class AdvancedMarkerElement {
    record: MarkerRecord;
    attachedMap: GoogleMap | null;
    gmpDraggable = false;
    firstElementChild?: HTMLElement;
    constructor(options: { map: GoogleMap; position: MapPoint; title: string }) {
      this.attachedMap = options.map;
      this.record = { position: options.position, title: options.title, attached: true };
      markers.push(this.record);
    }
    set position(point: MapPoint) {
      this.record.position = point;
    }
    get map() {
      return this.attachedMap;
    }
    set map(map: GoogleMap | null) {
      this.attachedMap = map;
      this.record.attached = map !== null;
    }
    append(node: HTMLElement) {
      this.firstElementChild = node;
    }
  }
  class LatLngBounds {
    points: MapPoint[] = [];
    extend(point: MapPoint) {
      this.points.push(point);
    }
    isEmpty = () => this.points.length === 0;
  }
  const maps = {
    importLibrary: vi.fn(async (library: string) =>
      library === 'maps' ? { Map: GoogleMap } : { AdvancedMarkerElement },
    ),
    Polyline: class {
      setMap = vi.fn();
    },
    LatLngBounds,
    event: { trigger: vi.fn(), clearInstanceListeners: vi.fn() },
  };
  vi.stubGlobal('google', { maps });
  return { markers, fitBounds };
}

describe.each(['leaflet', 'google'] as const)('%s adapter endpoint markers', (provider) => {
  let sdk: ReturnType<typeof leafletSdk>;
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
          : { provider, apiKey: 'test-key', mapId: 'test-map' },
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
      { position: route[0], title: 'Route start', attached: true },
      { position: route[2], title: 'Route end', attached: true },
    ]);
  }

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
      { position: unrelatedValue, title: 'Selected location', attached: true },
    ]);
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
