import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import Modal from '../src/lib/components/overlays/Modal.svelte';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it('waits for exit before closing and cancels the exit when reopened', async () => {
  vi.useFakeTimers();
  const { container, rerender } = render(Modal, { heading: 'Dialog' });
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  const close = vi.fn(() => {
    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
  });
  dialog.close = close;
  dialog.animate = vi.fn() as unknown as typeof dialog.animate;
  await rerender({ open: true });
  await rerender({ open: false });
  expect(dialog.open).toBe(true);
  expect(dialog).toHaveAttribute('data-closing', 'true');
  await vi.advanceTimersByTimeAsync(90);
  expect(close).not.toHaveBeenCalled();
  await rerender({ open: true });
  await vi.advanceTimersByTimeAsync(200);
  expect(close).not.toHaveBeenCalled();
  const cancel = new Event('cancel', { cancelable: true });
  await fireEvent(dialog, cancel);
  expect(cancel.defaultPrevented).toBe(true);
  await vi.advanceTimersByTimeAsync(180);
  expect(close).toHaveBeenCalledOnce();
});
