import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Sidebar from '../src/docs/WordPressSidebar.svelte';
afterEach(cleanup);
it('orders category children alphabetically, including local component pages', () => {
  const { container, getByRole } = render(Sidebar, { route: 'app-root' });
  for (const submenu of container.querySelectorAll('.wp-submenu')) {
    const names = [...submenu.querySelectorAll('a')].map((a) =>
      a.textContent!.replace(/\s+/g, '').trim(),
    );
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  }
  expect(getByRole('link', { name: 'App Root' })).toHaveAttribute('aria-current', 'page');
  expect(getByRole('link', { name: 'Combobox' })).toHaveAttribute('href', '#combobox');
  expect(getByRole('link', { name: 'Data Table' })).toHaveAttribute('href', '#data-table');
  expect(getByRole('link', { name: 'Filter Bar' })).toHaveAttribute('href', '#filter-bar');
});
