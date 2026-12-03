import { afterEach, expect, it } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import MapPickerIframe from '../src/lib/components/embeds/MapPickerIframe.svelte';
afterEach(cleanup);
it('updates coordinates without remounting the iframe and tears it down', async () => {
  const { container, rerender, unmount } = render(MapPickerIframe, {
    src: 'https://maps.example.test/index.html',
    options: { provider: 'leaflet' },
    value: { lat: 1, lng: 2 },
    name: 'location',
  });
  await waitFor(() => expect(container.querySelector('iframe')).not.toBeNull());
  const iframe = container.querySelector('iframe');
  await rerender({ value: { lat: 3, lng: 4 } });
  expect(container.querySelector('iframe')).toBe(iframe);
  expect(container.querySelector('input[type="hidden"]')).toHaveValue('{"lat":3,"lng":4}');
  await rerender({
    mode: 'readonly',
    polyline: [
      { lat: 3, lng: 4 },
      { lat: 4, lng: 5 },
    ],
  });
  expect(container.querySelector('iframe')).toBe(iframe);
  await unmount();
  expect(container.querySelector('iframe')).toBeNull();
});
