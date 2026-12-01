import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { Search, Tag } from '@lucide/svelte';
import { Button, Badge, TextField } from '../src/lib';
import Example from '../src/docs/LucideIconExample.svelte';
afterEach(cleanup);
it('supports component-valued icon-only Buttons without losing accessible names', () => {
  const { getByRole } = render(Button, { icon: Search, accessibilityLabel: 'Search products' });
  const button = getByRole('button', { name: 'Search products' });
  expect(button).toHaveAttribute('data-icon-only', 'true');
  expect(button.querySelector('svg')).toHaveAttribute('fill', 'none');
  expect(button.querySelector('svg')).toHaveAttribute('stroke', 'currentColor');
});
it('supports external icon props in Badge and field components', () => {
  const badge = render(Badge, { icon: Tag });
  expect(badge.container.querySelector('svg')).not.toBeNull();
  const field = render(TextField, { label: 'Search', icon: Search });
  expect(field.container.querySelector('svg')).not.toBeNull();
});
it('includes correct library/provider imports in custom-icon examples', () => {
  const { container } = render(Example, { name: 'Button' });
  const source = container.querySelector('code')!.textContent!;
  expect(source).toContain("from '@lucide/svelte'");
  expect(source).toContain('icon={Search} accessibilityLabel="Search products"');
  expect(source).not.toContain('import { Icon, Button, Search');
});
