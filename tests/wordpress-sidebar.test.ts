import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Sidebar from '../src/docs/WordPressSidebar.svelte';
afterEach(cleanup);
it('keeps expansion independent from the current route and updates both on navigation', async () => {
  const { getByRole, rerender } = render(Sidebar, { route: 'text-field' });
  const forms = getByRole('link', { name: 'Forms' });
  const feedback = getByRole('link', { name: 'Feedback' });
  expect(forms).toHaveClass('wp-has-current-submenu');
  await fireEvent.click(feedback);
  expect(feedback).toHaveAttribute('aria-expanded', 'true');
  expect(forms).toHaveAttribute('aria-expanded', 'false');
  expect(forms).toHaveClass('wp-has-current-submenu');
  await rerender({ route: 'badge' });
  expect(feedback).toHaveClass('wp-has-current-submenu');
  expect(getByRole('link', { name: 'Badge' })).toHaveAttribute('aria-current', 'page');
});
