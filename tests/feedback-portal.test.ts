import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import SaveHarness from './fixtures/SaveBarHarness.svelte';
import ToastHarness from './fixtures/ToastHarness.svelte';
import type { SaveBarController } from '../src/lib/utilities/save-bar-types';
import type { ToastController } from '../src/lib/utilities/toast-types';
import { get } from 'svelte/store';
import { feedbackPhase } from '../src/lib/utilities/feedback-portal';
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
it.each(['toast-first', 'save-first'])(
  'shares a portal and transitions safely (%s)',
  async (order) => {
    vi.useFakeTimers();
    let save!: SaveBarController, toast!: ToastController;
    render(SaveHarness, { ready: (value) => (save = value) });
    render(ToastHarness, { ready: (value) => (toast = value) });
    if (order === 'toast-first') toast.show('Saved', { duration: 500 });
    await save.show();
    if (order === 'save-first') toast.show('Saved', { duration: 500 });
    await vi.advanceTimersByTimeAsync(240);
    await tick();
    const portal = document.querySelector('[data-woopify-feedback-portal]')!;
    expect(document.querySelectorAll('[data-woopify-feedback-portal]')).toHaveLength(1);
    expect(portal.querySelector('[data-woopify-toast-host]')).not.toBeNull();
    expect(portal.querySelector('[data-woopify-save-bar-host]')).not.toBeNull();
    expect(get(feedbackPhase)).toBe('save');
    expect(portal.querySelector('.toast')).toHaveAttribute('hidden');
    await vi.advanceTimersByTimeAsync(2000);
    expect(toast.showing).toBe(true);
    await save.discard();
    expect(get(feedbackPhase)).toBe('switching');
    await vi.advanceTimersByTimeAsync(240);
    await tick();
    expect(get(feedbackPhase)).toBe('toast');
    expect(portal.querySelector('.toast')).not.toHaveAttribute('hidden');
    await vi.advanceTimersByTimeAsync(499);
    expect(toast.showing).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(toast.showing).toBe(false);
  },
);
it('temporarily shows an error toast without releasing the Save Bar guard', async () => {
  vi.useFakeTimers();
  let save!: SaveBarController, toast!: ToastController;
  render(SaveHarness, { ready: (value) => (save = value) });
  render(ToastHarness, { ready: (value) => (toast = value) });
  await save.show();
  await vi.advanceTimersByTimeAsync(240);
  const id = toast.show('Save failed', { isError: true, duration: 0 });
  await vi.advanceTimersByTimeAsync(240);
  await tick();
  expect(get(feedbackPhase)).toBe('toast');
  expect(save.showing).toBe(true);
  expect(await save.guardNavigation(() => {})).toBe(false);
  expect(document.querySelector('.toast')).not.toHaveAttribute('hidden');
  toast.hide(id);
  expect(get(feedbackPhase)).toBe('switching');
  await vi.advanceTimersByTimeAsync(240);
  expect(get(feedbackPhase)).toBe('save');
  expect(save.showing).toBe(true);
});
