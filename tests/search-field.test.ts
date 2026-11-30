import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import SearchField from '../src/lib/components/forms/SearchField.svelte';
afterEach(cleanup);
it('renders a decorative search SVG and preserves native search input events', async () => {
  const oninput = vi.fn();
  const { container, getByRole } = render(SearchField, {
    label: 'Search products',
    placeholder: 'Search by name',
    oninput,
  });
  expect(container.querySelector('.search-icon')).toHaveAttribute('aria-hidden', 'true');
  expect(container.querySelector('.search-icon svg')).toHaveAttribute('viewBox', '0 0 16 16');
  expect(container.textContent).not.toContain('⌕');
  const input = getByRole('searchbox', { name: 'Search products' });
  await fireEvent.input(input, { target: { value: 'Tote' } });
  expect(input).toHaveValue('Tote');
  expect(oninput).toHaveBeenCalledOnce();
});
