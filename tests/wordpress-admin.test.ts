import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { get } from 'svelte/store';
import ReferencePlayground from '../src/docs/ReferencePlayground.svelte';
import { installWordPressSimulation, wordpressAdminStatus } from '../src/docs/wordpress-admin';
afterEach(cleanup);
it('always marks previews for WordPress and has no environment toggle', () => {
  const { queryByRole, container } = render(ReferencePlayground, { name: 'Button' });
  expect(queryByRole('checkbox', { name: 'Simulate WordPress admin CSS' })).toBeNull();
  expect(container.querySelector('.preview')).toHaveAttribute('data-wordpress-admin', 'true');
});
it('unconditionally installs core CSS and restores document state on teardown', () => {
  const dispose = installWordPressSimulation();
  const link = document.querySelector<HTMLLinkElement>('link[data-wordpress-admin-styles]')!;
  expect(link.href).toContain('/wordpress-admin/7.1.5/admin.css');
  expect(document.body).toHaveClass('wp-admin', 'wp-core-ui', 'admin-color-fresh');
  expect(get(wordpressAdminStatus)).toBe('loading');
  link.dispatchEvent(new Event('load'));
  expect(get(wordpressAdminStatus)).toBe('ready');
  dispose();
  expect(document.querySelector('link[data-wordpress-admin-styles]')).toBeNull();
  expect(document.body).not.toHaveClass('wp-admin');
  expect(get(wordpressAdminStatus)).toBe('off');
});
