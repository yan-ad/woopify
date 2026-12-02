import { afterEach, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { woopify } from '../src/lib/utilities/woopify';
afterEach(async () => {
  woopify.loading(false);
  await tick();
  document.querySelector('.woopify-app-root')?.remove();
  document.getElementById('wpadminbar')?.remove();
  vi.restoreAllMocks();
});
it('mounts one shared indicator, preserves WordPress styling and removes it on false', async () => {
  const root = document.createElement('main');
  root.className = 'woopify-app-root';
  root.style.setProperty('--woopify-primary', '#2271b1');
  document.body.append(root);
  woopify.loading(false);
  woopify.loading(true);
  woopify.loading(true);
  await tick();
  expect(document.querySelectorAll('[data-woopify-loading-host]')).toHaveLength(1);
  const indicator = root.querySelector('[role=progressbar]');
  expect(indicator).toHaveAttribute('aria-label', 'Loading');
  expect(indicator).not.toHaveAttribute('aria-valuenow');
  woopify.loading(false);
  expect(document.querySelector('[data-woopify-loading-host]')).toBeNull();
  expect(root.style.getPropertyValue('--woopify-primary')).toBe('#2271b1');
});
it('supports rapid show/hide and follows the WordPress toolbar offset', async () => {
  const toolbar = document.createElement('div');
  toolbar.id = 'wpadminbar';
  vi.spyOn(toolbar, 'getBoundingClientRect').mockReturnValue({ bottom: 32 } as DOMRect);
  document.body.append(toolbar);
  woopify.loading(true);
  woopify.loading(false);
  woopify.loading(true);
  await tick();
  expect((document.querySelector('[role=progressbar]') as HTMLElement).style.top).toBe('32px');
  vi.spyOn(toolbar, 'getBoundingClientRect').mockReturnValue({ bottom: 46 } as DOMRect);
  window.dispatchEvent(new Event('resize'));
  await tick();
  expect((document.querySelector('[role=progressbar]') as HTMLElement).style.top).toBe('46px');
});
it('rejects non-boolean calls', () => {
  expect(() => woopify.loading('yes' as unknown as boolean)).toThrow(TypeError);
});
it('keeps navigation loading independent from manual loading and overlapping navigation', async () => {
  const { beginNavigationLoading } = await import('../src/lib/utilities/woopify');
  const first = beginNavigationLoading();
  const second = beginNavigationLoading();
  woopify.loading(false);
  first();
  expect(document.querySelector('[data-woopify-loading-host]')).not.toBeNull();
  woopify.loading(true);
  second();
  expect(document.querySelector('[data-woopify-loading-host]')).not.toBeNull();
  woopify.loading(false);
  expect(document.querySelector('[data-woopify-loading-host]')).toBeNull();
});
