import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import MapPicker from '../src/lib/components/forms/MapPicker.svelte';
import type {
  MapAdapterConfig,
  MapPickerAdapter,
} from '../src/lib/components/forms/map-picker-types';
import { validMapPoint } from '../src/lib/components/forms/map-picker-types';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function adapter(): MapPickerAdapter {
  return {
    update: vi.fn(),
    setView: vi.fn(),
    zoomBy: vi.fn(),
    fit: vi.fn(),
    resize: vi.fn(),
    destroy: vi.fn(),
  };
}
it('supports provider-neutral editing, readonly routes and internal controls', async () => {
  const map = adapter();
  let config!: MapAdapterConfig;
  const loader = vi.fn(async (next: MapAdapterConfig) => {
    config = next;
    return map;
  });
  const onchange = vi.fn();
  const route = [
    { lat: -6.2, lng: 106.8 },
    { lat: -6.1, lng: 106.9 },
  ];
  const { getByRole, rerender, unmount } = render(MapPicker, {
    options: { provider: 'leaflet' },
    loadAdapter: loader,
    polyline: route,
    onchange,
  });
  await waitFor(() => expect(map.update).toHaveBeenCalled());
  config.onpick({ lat: 1, lng: 2 });
  expect(onchange).toHaveBeenCalledWith({ lat: 1, lng: 2 });
  await fireEvent.click(getByRole('button', { name: 'Zoom in' }));
  expect(map.zoomBy).toHaveBeenCalledWith(1);
  expect(document.querySelector('.center-pin')).not.toBeNull();
  expect(config.polyline).toEqual([]);
  expect(document.querySelector('[aria-label="Fit route"][type="button"]')).toBeNull();
  await rerender({ mode: 'readonly', value: { lat: 1, lng: 2 }, loadAdapter: loader });
  config.onpick({ lat: 3, lng: 4 });
  expect(onchange).toHaveBeenCalledOnce();
  await waitFor(() =>
    expect(map.update).toHaveBeenLastCalledWith(
      { lat: 1, lng: 2 },
      route,
      false,
      expect.any(String),
      false,
    ),
  );
  expect(loader).toHaveBeenCalledOnce();
  expect(document.querySelector('.center-pin')).toBeNull();
  await fireEvent.click(getByRole('button', { name: 'Fit route' }));
  expect(map.fit).toHaveBeenCalledOnce();
  expect(getByRole('button', { name: 'Zoom out' })).toBeEnabled();
  await rerender({ disabled: true });
  expect(getByRole('button', { name: 'Zoom out' })).toBeEnabled();
  await fireEvent.click(getByRole('button', { name: 'Zoom out' }));
  expect(map.zoomBy).toHaveBeenLastCalledWith(-1);
  await unmount();
  expect(map.destroy).toHaveBeenCalledOnce();
});
it('destroys a late-loading map after unmount', async () => {
  const map = adapter();
  let complete!: (map: MapPickerAdapter) => void;
  const loader = vi.fn(() => new Promise<MapPickerAdapter>((resolve) => (complete = resolve)));
  const { unmount } = render(MapPicker, { options: { provider: 'leaflet' }, loadAdapter: loader });
  await waitFor(() => expect(loader).toHaveBeenCalledOnce());
  await unmount();
  complete(map);
  await waitFor(() => expect(map.destroy).toHaveBeenCalledOnce());
});
it('shows a sanitized error and retries without displaying provider credentials', async () => {
  const onerror = vi.fn();
  const loader = vi.fn(async () => {
    throw new Error('secret-key');
  });
  const { getByRole, container } = render(MapPicker, {
    options: { provider: 'google', apiKey: 'secret-key' },
    loadAdapter: loader,
    onerror,
  });
  await waitFor(() => expect(getByRole('alert')).toBeInTheDocument());
  expect(container).not.toHaveTextContent('secret-key');
  expect(onerror).toHaveBeenCalledWith(
    expect.objectContaining({ message: expect.not.stringContaining('secret-key') }),
  );
  await fireEvent.click(getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
});
it('rejects invalid coordinates', () => {
  expect(validMapPoint({ lat: 90, lng: 180 })).toBe(true);
  expect(validMapPoint({ lat: NaN, lng: 1 })).toBe(false);
  expect(validMapPoint({ lat: 91, lng: 181 })).toBe(false);
});
it('does not track synchronous SDK pick callbacks as effect dependencies', async () => {
  const map = adapter();
  let picks = 0;
  const loadAdapter = async (config: MapAdapterConfig) => {
    map.setView = vi.fn(() => {
      if (picks++ < 5) config.onpick({ lat: 1, lng: 2 });
    });
    return map;
  };
  render(MapPicker, { options: { provider: 'leaflet' }, loadAdapter });
  await waitFor(() => expect(map.setView).toHaveBeenCalled());
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(map.setView).toHaveBeenCalledOnce();
});
it('rejects picks outside the circle and restores the last allowed location', async () => {
  const map = adapter();
  map.setBoundary = vi.fn();
  let config!: MapAdapterConfig;
  const boundary = { center: { lat: 0, lng: 0 }, radius: 1000 };
  const onchange = vi.fn();
  const loadAdapter = vi.fn(async (next: MapAdapterConfig) => {
    config = next;
    return map;
  });
  const { container, rerender } = render(MapPicker, {
    options: { provider: 'leaflet' },
    boundary,
    value: { lat: 0, lng: 0 },
    onchange,
    loadAdapter,
    name: 'location',
  });
  await waitFor(() => expect(map.setBoundary).toHaveBeenCalledWith(boundary, expect.any(String)));
  config.onpick({ lat: 1, lng: 1 });
  expect(onchange).not.toHaveBeenCalled();
  expect(map.setView).toHaveBeenLastCalledWith({ lat: 0, lng: 0 }, 13);
  config.onpick({ lat: 0.001, lng: 0 });
  expect(onchange).toHaveBeenCalledOnce();
  await rerender({ value: { lat: 1, lng: 1 } });
  expect(container.querySelector('input[type="hidden"]')).toHaveValue('');
  expect(container.querySelector<HTMLInputElement>('input.validation')!.checkValidity()).toBe(
    false,
  );
  await rerender({ boundary: undefined });
  expect(loadAdapter).toHaveBeenCalledOnce();
});
