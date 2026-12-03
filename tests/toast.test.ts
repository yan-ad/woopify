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
  expect(toast.update(id, 'Updated')).toBe(id);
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
it('shows a persistent loading spinner on the left and replaces it on completion', async () => {
  vi.useFakeTimers();
  const { toast } = setup();
  const id = toast.show('Saving…', { loading: true });
  await tick();
  const spinner = document.querySelector('.toast .loading-indicator');
  expect(spinner?.querySelector('[role="status"]')).not.toBeNull();
  expect(spinner).toHaveAttribute('aria-hidden', 'true');
  expect(spinner?.nextElementSibling).toHaveClass('message');
  await vi.advanceTimersByTimeAsync(6000);
  expect(toast.showing).toBe(true);
  expect(toast.update(id, 'Saved', { loading: false })).toBe(id);
  await tick();
  expect(document.querySelector('.toast .loading-indicator')).toBeNull();
  expect(document.querySelector('.toast .message')).toHaveTextContent('Saved');
  await vi.advanceTimersByTimeAsync(5000);
  expect(toast.showing).toBe(false);
});
it('respects an explicit loading toast duration', async () => {
  vi.useFakeTimers();
  const { toast } = setup();
  toast.show('Loading', { loading: true, duration: 100 });
  await tick();
  await vi.advanceTimersByTimeAsync(100);
  expect(toast.showing).toBe(false);
});
it('stacks different IDs newest first and updates an existing ID in place', async () => {
  const { toast } = setup({ duration: 0 });
  toast.show('First', { id: 'first' });
  toast.show('Saving', { id: 'second', loading: true });
  await tick();
  expect([...document.querySelectorAll('.toast .message')].map((el) => el.textContent)).toEqual([
    'Saving',
    'First',
  ]);
  expect(toast.show('Saved', { id: 'second' })).toBe('second');
  await tick();
  expect(document.querySelectorAll('.toast')).toHaveLength(2);
  expect(document.querySelector('.loading-indicator')).toBeNull();
  toast.hide('second');
  await tick();
  expect(toast.showing).toBe(true);
  expect(document.querySelector('.toast:not([hidden]) .message')).toHaveTextContent('First');
});
it('expands on hover/focus and pauses all stacked timers until interaction ends', async () => {
  vi.useFakeTimers();
  const { toast } = setup({ duration: 1000 });
  toast.show('First', { id: 'first' });
  toast.show('Second', { id: 'second' });
  await tick();
  const region = document.querySelector('.toast-viewport')!;
  await vi.advanceTimersByTimeAsync(300);
  await fireEvent.pointerEnter(region);
  expect(document.querySelector('.toast-stack')).toHaveAttribute('data-expanded', 'true');
  await vi.advanceTimersByTimeAsync(2000);
  expect(toast.showing).toBe(true);
  await fireEvent.focusIn(region.querySelector('button')!);
  await fireEvent.pointerLeave(region);
  expect(document.querySelector('.toast-stack')).toHaveAttribute('data-expanded', 'true');
  await fireEvent.focusOut(region.querySelector('button')!, { relatedTarget: document.body });
  expect(document.querySelector('.toast-stack')).toHaveAttribute('data-expanded', 'false');
  await vi.advanceTimersByTimeAsync(700);
  expect(toast.showing).toBe(false);
});
it('maintains separate lifetimes for each ID', async () => {
  vi.useFakeTimers();
  const { toast } = setup();
  toast.show('Short', { id: 'short', duration: 100 });
  toast.show('Persistent', { id: 'persistent', duration: 0 });
  await tick();
  await vi.advanceTimersByTimeAsync(100);
  expect(document.querySelector('.toast:not([hidden]) .message')).toHaveTextContent('Persistent');
  expect(toast.showing).toBe(true);
  toast.hide('persistent');
  expect(toast.showing).toBe(false);
});

it('stacks by default and destroys only the requested toast without disposing the controller', async () => {
  const { toast } = setup({ duration: 0 });
  const first = toast.show('First');
  const second = toast.show('Second');
  expect(first).not.toBe(second);
  await tick();
  expect(document.querySelectorAll('.toast')).toHaveLength(2);
  expect(document.querySelector('.stack-toggle')).toBeNull();
  toast.destroy(first);
  await tick();
  expect(document.querySelectorAll('.toast')).toHaveLength(1);
  expect(document.querySelector('.message')).toHaveTextContent('Second');
  expect(toast.update(first, 'Missing')).toBeUndefined();
  toast.show('Third');
  await tick();
  expect(document.querySelectorAll('.toast')).toHaveLength(2);
  toast.destroy();
  expect(document.querySelector('[aria-label="Notifications"]')).toBeNull();
});
