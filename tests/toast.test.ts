import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import { tick } from 'svelte';
import Harness from './fixtures/ToastHarness.svelte';
import type { ToastController, ToastOptions } from '../src/lib/utilities/toast-types';
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
function setup(options: ToastOptions = {}) {
  let toast!: ToastController;
  const view = render(Harness, { ready: (value) => (toast = value), options });
  return { toast, view };
}
it('shows the message and replaces it without creating another card', async () => {
  const { toast } = setup({ duration: 0 });
  const id = toast.show('Saved');
  await tick();
  expect(document.querySelector('.toast .message')).toHaveTextContent('Saved');
  expect(document.querySelector('[aria-label="Notifications"]')).not.toBeNull();
  expect(toast.show('Updated')).toBe(id);
  await tick();
  expect(document.querySelectorAll('.toast')).toHaveLength(1);
  expect(document.querySelector('.toast .message')).toHaveTextContent('Updated');
});
it('automatically dismisses with a configurable timer and supports persistent messages', async () => {
  vi.useFakeTimers();
  const dismissed = vi.fn();
  const { toast } = setup({ duration: 1000, onDismiss: dismissed });
  toast.show('Saved');
  await tick();
  await vi.advanceTimersByTimeAsync(999);
  expect(toast.showing).toBe(true);
  await vi.advanceTimersByTimeAsync(1);
  expect(toast.showing).toBe(false);
  expect(dismissed).not.toHaveBeenCalled();
  toast.show('Persistent', { duration: 0 });
  await vi.advanceTimersByTimeAsync(10000);
  expect(toast.showing).toBe(true);
  toast.hide('different-id');
  expect(toast.showing).toBe(true);
  toast.hide();
  expect(toast.showing).toBe(false);
});
it('pauses independently for hover and keyboard focus and resumes remaining duration', async () => {
  vi.useFakeTimers();
  const { toast } = setup({ duration: 1000 });
  toast.show('Saved');
  await tick();
  const card = document.querySelector('.toast')!;
  await vi.advanceTimersByTimeAsync(400);
  await fireEvent.pointerEnter(card);
  await fireEvent.focusIn(card.querySelector('button')!);
  await vi.advanceTimersByTimeAsync(2000);
  await fireEvent.pointerLeave(card);
  await vi.advanceTimersByTimeAsync(2000);
  expect(toast.showing).toBe(true);
  await fireEvent.focusOut(card.querySelector('button')!, { relatedTarget: document.body });
  await vi.advanceTimersByTimeAsync(599);
  expect(toast.showing).toBe(true);
  await vi.advanceTimersByTimeAsync(1);
  expect(toast.showing).toBe(false);
});
it('supports explicit close, shared owners and cleanup', async () => {
  const a = setup({ duration: 0 }),
    b = setup({ duration: 0 });
  a.toast.show('First');
  b.toast.show('Second', { dismissLabel: 'Close second' });
  await tick();
  expect(document.querySelectorAll('[data-woopify-toast-host]')).toHaveLength(1);
  const close = document.querySelector('[aria-label="Close second"]')!;
  expect(close.querySelector('svg')).not.toBeNull();
  await fireEvent.click(close);
  expect(b.toast.showing).toBe(false);
  a.view.unmount();
  expect(document.querySelector('[data-woopify-toast-host]')).not.toBeNull();
  b.view.unmount();
  expect(document.querySelector('[data-woopify-toast-host]')).toBeNull();
});
it('does not retain a hover pause after a toast is dismissed and shown again', async () => {
  vi.useFakeTimers();
  const { toast } = setup({ duration: 500 });
  toast.show('First');
  await tick();
  await fireEvent.pointerEnter(document.querySelector('.toast')!);
  toast.hide();
  toast.show('Second');
  await tick();
  await vi.advanceTimersByTimeAsync(500);
  expect(toast.showing).toBe(false);
});
it('supports Shopify action, error and user-dismiss callbacks without calling onDismiss for hide(id)', async () => {
  const onAction = vi.fn(),
    onDismiss = vi.fn();
  const { toast } = setup({ duration: 0 });
  const id = toast.show('Could not save', { isError: true, action: 'Retry', onAction, onDismiss });
  await tick();
  expect(document.querySelector('.toast')).toHaveClass('is-error');
  await fireEvent.click(document.querySelector('.action button')!);
  expect(onAction).toHaveBeenCalledOnce();
  expect(toast.showing).toBe(true);
  toast.hide(id);
  expect(onDismiss).not.toHaveBeenCalled();
  toast.show('Saved', { onDismiss });
  await tick();
  await fireEvent.click(document.querySelector('.dismiss button')!);
  expect(onDismiss).toHaveBeenCalledOnce();
});
