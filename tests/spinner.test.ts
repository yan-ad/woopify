import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import { M3Animator } from '@alerix/m3-loading-indicator';
import Spinner from '../src/lib/components/feedback/Spinner.svelte';
let preference: {
  matches: boolean;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};
beforeEach(() => {
  preference = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => preference),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    new Proxy({}, { get: () => vi.fn() }) as CanvasRenderingContext2D,
  );
  vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each([
  ['base', 20],
  ['large', 32],
  ['large-100', 44],
] as const)(
  'renders the M3 canvas at %s size with a single accessible status',
  async (size, pixels) => {
    const { getByRole, container } = render(Spinner, {
      size,
      accessibilityLabel: 'Loading orders',
    });
    expect(getByRole('status', { name: 'Loading orders' })).toHaveAttribute('data-size', size);
    await waitFor(() => expect(container.querySelector('canvas')).not.toBeNull());
    const canvas = container.querySelector('canvas')!;
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas.style.width).toBe(`${pixels}px`);
    expect(canvas.style.height).toBe(`${pixels}px`);
  },
);
it('observes reduced-motion preference changes and removes the listener on teardown', async () => {
  const { unmount } = render(Spinner);
  expect(preference.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));
  preference.matches = true;
  preference.addEventListener.mock.calls[0][1]();
  const update = vi.spyOn(M3Animator.prototype, 'update');
  await waitFor(() => {
    const frame = vi.mocked(window.requestAnimationFrame).mock.calls.at(-1)![0];
    frame(100);
    expect((update.mock.instances.at(-1) as M3Animator | undefined)?.paused).toBe(true);
  });
  await unmount();
  expect(preference.removeEventListener).toHaveBeenCalledWith(
    'change',
    preference.addEventListener.mock.calls[0][1],
  );
});

it('reserves its size and exposes a fallback before the animation loads', () => {
  const { getByRole, container, unmount } = render(Spinner, { size: 'large' });
  const status = getByRole('status', { name: 'Loading' });
  expect(status.style.width).toBe('32px');
  expect(status.style.height).toBe('32px');
  expect(container.querySelector('.fallback')).toHaveAttribute('aria-hidden', 'true');
  unmount();
});
