import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import Harness from './fixtures/SaveBarHarness.svelte';
import type {
  SaveBarController,
  SaveBarOptions,
  SaveBarState,
} from '../src/lib/utilities/save-bar-types';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});
function setup(options: SaveBarOptions = {}) {
  let bar!: SaveBarController;
  const view = render(Harness, { ready: (value) => (bar = value), options });
  let state!: SaveBarState;
  bar.state.subscribe((value) => (state = value));
  return { bar, view, state: () => state };
}
it('shows the pill with actual Woopify buttons and saves before hiding', async () => {
  const onSave = vi.fn();
  const { bar } = setup({ onSave });
  await bar.show();
  const region = document.querySelector('[aria-label="Unsaved changes"]')!;
  expect(region.querySelectorAll('.woopify-button')).toHaveLength(2);
  expect(region.querySelector('[data-variant="primary"]')).toHaveTextContent('Save');
  expect(bar.showing).toBe(true);
  await bar.save();
  expect(onSave).toHaveBeenCalledOnce();
  expect(bar.showing).toBe(false);
});
it('keeps pending and failed actions guarded and allows retry', async () => {
  let release!: () => void;
  const onSave = vi.fn(() => new Promise<void>((resolve) => (release = resolve)));
  const { bar } = setup({ onSave });
  await bar.show();
  const saving = bar.save();
  expect(bar.loading).toBe(true);
  expect(await bar.discard()).toBe(false);
  await bar.hide();
  expect(bar.showing).toBe(true);
  release();
  await saving;
  expect(bar.showing).toBe(false);
  bar.update({
    onSave: () => {
      throw new Error('Network failed');
    },
  });
  await bar.show();
  expect(await bar.save()).toBe(false);
  expect(bar.showing).toBe(true);
  await waitFor(() =>
    expect(document.querySelector('[role="alert"]')).toHaveTextContent('Network failed'),
  );
  bar.update({ onSave: () => false });
  expect(await bar.save()).toBe(false);
  bar.update({ onSave: () => {} });
  expect(await bar.save()).toBe(true);
});
it('blocks links, URL history mutations, Escape and unload only while shown', async () => {
  const { bar, state } = setup();
  await bar.show();
  const link = document.createElement('a');
  link.href = '/other';
  document.body.append(link);
  const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
  link.dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
  history.pushState(null, '', '/other');
  expect(location.pathname).toBe('/');
  history.replaceState(null, '', '/replace');
  expect(location.pathname).toBe('/');
  const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
  window.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(state().jiggle).toBe(4);
  const unload = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
  await bar.discard();
  history.pushState(null, '', '/allowed');
  expect(location.pathname).toBe('/allowed');
  link.remove();
});
it('waits for resolution before explicit navigation and rejects pending waits on teardown', async () => {
  const { bar, view } = setup();
  await bar.show();
  const navigate = vi.fn();
  expect(await bar.guardNavigation(navigate)).toBe(false);
  expect(navigate).not.toHaveBeenCalled();
  let resolved = false;
  const wait = bar.leaveConfirmation().then(() => (resolved = true));
  await Promise.resolve();
  expect(resolved).toBe(false);
  await bar.discard();
  await wait;
  expect(resolved).toBe(true);
  expect(await bar.guardNavigation(navigate)).toBe(true);
  await bar.toggle();
  const rejected = expect(bar.leaveConfirmation()).rejects.toMatchObject({ name: 'AbortError' });
  view.unmount();
  await rejected;
  expect(document.querySelector('[data-woopify-save-bar-host]')).toBeNull();
});
it('restores browser hooks only after all owners are destroyed', async () => {
  const original = history.pushState;
  const a = setup(),
    b = setup();
  await a.bar.show();
  await b.bar.show();
  a.bar.destroy();
  history.pushState(null, '', '/blocked');
  expect(location.pathname).toBe('/');
  b.bar.destroy();
  expect(history.pushState).toBe(original);
});
it('supports initial and live custom message and action labels', async () => {
  const { bar } = setup({
    message: 'Unsaved product',
    saveLabel: 'Publish',
    discardLabel: 'Revert',
  });
  await bar.show();
  const region = document.querySelector('[role="region"][aria-label="Unsaved product"]')!;
  expect(region).toHaveTextContent('Publish');
  expect(region).toHaveTextContent('Revert');
  bar.update({ message: 'Unsaved settings', saveLabel: 'Apply', discardLabel: 'Cancel edits' });
  await waitFor(() => expect(region).toHaveAttribute('aria-label', 'Unsaved settings'));
  expect(region).toHaveTextContent('Apply');
  expect(region).toHaveTextContent('Cancel edits');
  await bar.hide();
  expect(region.closest('.positioner')).toHaveAttribute('hidden');
  expect((region.closest('.positioner') as HTMLElement).inert).toBe(true);
});
it('avoids a spinner flash on instant discard and freezes async save feedback during exit', async () => {
  const { bar } = setup();
  await bar.show();
  await bar.discard();
  expect(document.querySelector('.save-bar .woopify-button-spinner')).toBeNull();
  let release!: () => void;
  bar.update({
    onSave: () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  });
  await bar.show();
  const saving = bar.save();
  expect(document.querySelector('.save-bar .woopify-button-spinner')).toBeNull();
  await waitFor(() =>
    expect(document.querySelector('.save-bar .woopify-button-spinner')).not.toBeNull(),
  );
  release();
  await saving;
  expect(document.querySelector('.positioner')).toHaveAttribute('hidden');
  expect(document.querySelector('.save-bar .woopify-button-spinner')).not.toBeNull();
  await bar.show();
  expect(document.querySelector('.save-bar .woopify-button-spinner')).toBeNull();
});
