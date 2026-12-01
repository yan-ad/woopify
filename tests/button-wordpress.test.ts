import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Button from '../src/lib/components/actions/Button.svelte';
afterEach(cleanup);
it('uses a namespaced class for buttons and links to avoid WordPress .button rules', () => {
  const button = render(Button, { accessibilityLabel: 'Save' }).getByRole('button');
  expect(button).toHaveClass('woopify-button');
  expect(button).not.toHaveClass('button');
  const link = render(Button, { accessibilityLabel: 'Products', href: '/products' }).getByRole(
    'link',
  );
  expect(link).toHaveClass('woopify-button');
  expect(link).not.toHaveClass('button');
});
