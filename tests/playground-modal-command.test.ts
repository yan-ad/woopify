import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ReferencePlayground from '../src/docs/ReferencePlayground.svelte';
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('closes the playground modal with its hide command and emits a usable snippet', async () => {
  const oncode = vi.fn();
  const { getByRole, container } = render(ReferencePlayground, { name: 'Modal', oncode });
  await fireEvent.click(getByRole('button', { name: 'View product details' }));
  const dialog = container.querySelector('dialog')!;
  await waitFor(() => expect(dialog.open).toBe(true));
  await fireEvent.click(getByRole('button', { name: 'Done' }));
  await waitFor(() => expect(dialog.open).toBe(false));
  expect(oncode.mock.lastCall?.[0]).toContain('id={"subject"}');
  expect(oncode.mock.lastCall?.[0]).toContain('commandFor={"subject"}');
  expect(oncode.mock.lastCall?.[0]).toContain('command={"--hide"}');
});
