import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { Search, Tag } from '@lucide/svelte';
import { Icon, configureIcons } from '../src/lib';
import { icons } from '../src/docs/lucide-icons';
import Harness from './fixtures/IconProviderHarness.svelte';
afterEach(() => {
  cleanup();
  configureIcons(icons);
});
it('renders no provider by default and reacts to application registration', async () => {
  configureIcons({});
  const { container } = render(Icon, { type: 'search' });
  expect(container.querySelector('svg')).toBeNull();
  configureIcons({ search: Search });
  const { tick } = await import('svelte');
  await tick();
  expect(container.querySelector('svg')).toHaveClass('lucide-search');
});
it('isolates context registries and reacts to provider updates', async () => {
  configureIcons({ search: Search });
  const { getByRole, rerender } = render(Harness, { icons: { search: Tag } });
  expect(getByRole('img').querySelector('svg')).toHaveClass('lucide-tag');
  await rerender({ icons: { search: Search } });
  expect(getByRole('img').querySelector('svg')).toHaveClass('lucide-search');
});
