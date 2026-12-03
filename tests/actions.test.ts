import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import ActionsHarness from './ActionsHarness.svelte';
import Button from '../src/lib/components/actions/Button.svelte';
import Progress from '../src/lib/components/feedback/Progress.svelte';
import { safeHref } from '../src/lib/types';

const dialogShowDescriptor = Object.getOwnPropertyDescriptor(
  HTMLDialogElement.prototype,
  'showModal',
);
const dialogCloseDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
function restoreProperty(target: object, name: string, descriptor?: PropertyDescriptor) {
  if (descriptor) Object.defineProperty(target, name, descriptor);
  else Reflect.deleteProperty(target, name);
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    }),
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: vi.fn(function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    }),
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  restoreProperty(HTMLDialogElement.prototype, 'showModal', dialogShowDescriptor);
  restoreProperty(HTMLDialogElement.prototype, 'close', dialogCloseDescriptor);
});

describe('actions and feedback', () => {
  it('invokes callbacks only for enabled buttons and preserves the loading accessible name', async () => {
    const onclick = vi.fn();
    render(ActionsHarness, { onclick });
    await fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(onclick).toHaveBeenCalledTimes(1);
    const disabled = screen.getByRole('button', { name: 'Disabled action' }) as HTMLButtonElement;
    const loading = screen.getByRole('button', { name: 'Loading action' }) as HTMLButtonElement;
    expect(disabled.disabled).toBe(true);
    expect(loading.disabled).toBe(true);
    expect(loading.getAttribute('aria-busy')).toBe('true');
    await waitFor(() =>
      expect(
        loading.querySelector('.woopify-button-spinner [role="status"] canvas'),
      ).not.toBeNull(),
    );
    expect(loading.querySelector('.woopify-button-spinner')).toHaveAttribute('aria-hidden', 'true');
    await fireEvent.click(disabled);
    await fireEvent.click(loading);
    expect(onclick).toHaveBeenCalledTimes(1);
  });

  it('renders safe links and protects new browsing contexts', () => {
    render(ActionsHarness);
    for (const [name, href] of [
      ['Products', '/products'],
      ['Orders', '/orders'],
    ]) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(href);
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
    expect(screen.getByRole('button', { name: 'Unsafe button' }).hasAttribute('href')).toBe(false);
    expect(screen.getByRole('button', { name: 'Unsafe link' }).hasAttribute('href')).toBe(false);
  });

  it.each([
    'javascript:alert(1)',
    ' JAVASCRIPT:alert(1) ',
    'java\nscript:alert(1)',
    'java\tscript:alert(1)',
    'vbscript:bad',
    'data:text/html,bad',
  ])('rejects unsafe href %j', (href) => {
    expect(safeHref(href)).toBeUndefined();
  });

  it('removes navigation and suppresses callbacks for a loading link button', async () => {
    const onclick = vi.fn();
    const { container } = render(Button, {
      href: '/products',
      loading: true,
      accessibilityLabel: 'Navigate',
      onclick,
    });
    const anchor = container.querySelector('a')!;
    expect(anchor.hasAttribute('href')).toBe(false);
    expect(anchor.getAttribute('aria-disabled')).toBe('true');
    await fireEvent.click(anchor);
    expect(onclick).not.toHaveBeenCalled();
  });

  it('dismisses a banner and reports completion', async () => {
    const ondismiss = vi.fn();
    const onafterhide = vi.fn();
    render(ActionsHarness, { ondismiss, onafterhide });
    await fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(ondismiss).toHaveBeenCalledOnce();
    expect(onafterhide).toHaveBeenCalledOnce();
  });

  it('allows banner dismissal to be canceled', async () => {
    const onafterhide = vi.fn();
    render(ActionsHarness, { ondismiss: (event) => event.preventDefault(), onafterhide });
    await fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.getByRole('status').textContent).toContain('Saved');
    expect(onafterhide).not.toHaveBeenCalled();
  });

  it('exposes a labeled progress bar and clamps values on updates', async () => {
    const { rerender } = render(Progress, {
      accessibilityLabel: 'Import progress',
      max: 100,
      value: 125,
    });
    const progress = screen.getByRole('progressbar', {
      name: 'Import progress',
    }) as HTMLProgressElement;
    expect(progress.max).toBe(100);
    expect(progress.value).toBe(100);
    await rerender({ value: -4 });
    expect(progress.value).toBe(0);
    await rerender({ value: 42 });
    expect(progress.value).toBe(42);
  });
});

describe('overlay commands', () => {
  it('opens a modal, closes via an inner command, and restores focus to the opener', async () => {
    const onshow = vi.fn();
    const onhide = vi.fn();
    render(ActionsHarness, { onshow, onhide });
    const trigger = screen.getByRole('button', { name: 'Open modal' });
    trigger.focus();
    await fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Edit product' }) as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(onshow).toHaveBeenCalledOnce();
    await fireEvent.click(screen.getByRole('button', { name: 'Finish editing' }));
    expect(dialog.open).toBe(false);
    expect(onhide).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
  });

  it('honors prevented commands and the modal close control', async () => {
    render(ActionsHarness);
    await fireEvent.click(screen.getByRole('button', { name: 'Prevent modal' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await fireEvent.click(screen.getByRole('button', { name: 'Open modal' }));
    await fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('toggles the fallback popover and dismisses with Escape or outside pointer input', async () => {
    render(ActionsHarness);
    const trigger = screen.getByRole('button', { name: 'Toggle actions' });
    const panel = document.getElementById('test-popover')!;
    await fireEvent.click(trigger);
    expect(panel.dataset.fallback).toBe('true');
    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel.dataset.fallback).toBe('false');
    expect(document.activeElement).toBe(trigger);
    await fireEvent.click(trigger);
    await fireEvent.pointerDown(document.body);
    expect(panel.dataset.fallback).toBe('false');
    await fireEvent.click(trigger);
    await fireEvent.click(trigger);
    expect(panel.dataset.fallback).toBe('false');
  });

  it('calls native popover methods and synchronizes native light dismissal', async () => {
    const visible = new WeakSet<HTMLElement>();
    const matches = HTMLElement.prototype.matches;
    vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (
      this: HTMLElement,
      selector,
    ) {
      return selector === ':popover-open' ? visible.has(this) : matches.call(this, selector);
    });
    const toggle = (element: HTMLElement, open: boolean) => {
      if (open) visible.add(element);
      else visible.delete(element);
      const event = new Event('toggle');
      Object.defineProperty(event, 'newState', { value: open ? 'open' : 'closed' });
      element.dispatchEvent(event);
    };
    const showPopover = vi.fn(function (this: HTMLElement) {
      toggle(this, true);
    });
    const hidePopover = vi.fn(function (this: HTMLElement) {
      toggle(this, false);
    });
    // jsdom does not implement the Popover API. Keep these definitions local to this test.
    Object.defineProperty(HTMLElement.prototype, 'showPopover', {
      configurable: true,
      value: showPopover,
    });
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
      configurable: true,
      value: hidePopover,
    });
    try {
      const onaftertoggle = vi.fn();
      render(ActionsHarness, { onaftertoggle });
      const trigger = screen.getByRole('button', { name: 'Toggle actions' });
      await fireEvent.click(trigger);
      expect(showPopover).toHaveBeenCalledOnce();
      // jsdom cannot apply :popover-open CSS even with methods mocked.
      await fireEvent.click(document.querySelector('#test-popover button')!);
      expect(hidePopover).toHaveBeenCalledOnce();
      await fireEvent.click(trigger);
      toggle(document.getElementById('test-popover')!, false);
      await waitFor(() => expect(onaftertoggle).toHaveBeenCalledTimes(4));
      await fireEvent.click(trigger);
      expect(showPopover).toHaveBeenCalledTimes(3);
    } finally {
      cleanup();
      delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
      delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
    }
  });
});
