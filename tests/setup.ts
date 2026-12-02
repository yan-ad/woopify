import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/svelte';
afterEach(cleanup);

import { configureIcons } from '../src/lib/components/content/icon-registry';
import { icons } from '../src/docs/lucide-icons';
configureIcons(icons);

// jsdom has no canvas renderer; loading indicators still exercise their real lifecycle.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    new Proxy({}, { get: () => vi.fn() }) as CanvasRenderingContext2D,
  );
});
