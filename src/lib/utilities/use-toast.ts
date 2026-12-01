import { onDestroy, onMount } from 'svelte';
import { feedbackPhase, setErrorToastVisible } from './feedback-portal';
import { get, writable } from 'svelte/store';
import { acquireToastViewport, publishToast, removeToast } from './toast-viewport';
import type { ToastController, ToastOptions, ToastState } from './toast-types';
export type { ToastController, ToastOptions, ToastState } from './toast-types';
let sequence = 0;

/** Call during component initialization. A shared viewport mounts automatically in the browser. */
export function useToast(defaults: ToastOptions = {}): ToastController {
  const id = `woopify-toast-${++sequence}`;
  let current: ToastState = {
    id,
    message: '',
    showing: false,
    dismissLabel: 'Dismiss notification',
    isError: false,
  };
  const state = writable(current);
  let options = defaults;
  let mounted = false,
    disposed = false;
  let release: (() => void) | undefined;
  let unsubscribePhase: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = 0,
    started = 0;
  const pauses = new Set<string>();
  const clear = () => {
    clearTimeout(timer);
    timer = undefined;
  };
  function schedule() {
    clear();
    if (!mounted || !current.showing || remaining <= 0 || pauses.size) return;
    started = Date.now();
    timer = setTimeout(() => controller.hide(), remaining);
  }
  function pause(reason: string) {
    if (pauses.has(reason)) return;
    if (timer !== undefined) remaining = Math.max(0, remaining - (Date.now() - started));
    clear();
    pauses.add(reason);
  }
  function resume(reason: string) {
    if (!pauses.delete(reason)) return;
    if (!pauses.size && current.showing && remaining === 0 && options.duration !== 0)
      controller.hide();
    else schedule();
  }
  function publish() {
    state.set(current);
    if (mounted && current.message)
      publishToast({
        ...current,
        dismiss: () => {
          controller.hide();
          options.onDismiss?.();
        },
        activate: () => options.onAction?.(),
        pause,
        resume,
      });
  }
  const controller: ToastController = {
    get showing() {
      return current.showing;
    },
    state: { subscribe: state.subscribe },
    show(message, next = {}) {
      if (disposed) return id;
      options = { ...defaults, ...next };
      const duration = options.duration ?? 5000;
      remaining = Number.isFinite(duration) ? Math.max(0, duration) : 5000;
      current = {
        id,
        message,
        showing: true,
        dismissLabel: options.dismissLabel ?? 'Dismiss notification',
        action: options.action,
        isError: options.isError ?? false,
      };
      if (mounted) setErrorToastVisible(controller, current.isError);
      if (mounted && get(feedbackPhase) !== 'toast') pauses.add('save-bar');
      publish();
      schedule();
      return id;
    },
    hide(target = id) {
      if (disposed || target !== id || !current.showing) return;
      clear();
      current = { ...current, showing: false };
      pauses.clear();
      if (mounted && document.hidden) pauses.add('document');
      publish();
      if (mounted) setErrorToastVisible(controller, false);
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      clear();
      current = { ...current, showing: false };
      state.set(current);
      unsubscribePhase?.();
      unsubscribePhase = undefined;
      if (mounted) setErrorToastVisible(controller, false);
      removeToast(id);
      release?.();
      release = undefined;
    },
  };
  onMount(() => {
    if (disposed) return;
    mounted = true;
    release = acquireToastViewport();
    setErrorToastVisible(controller, current.showing && current.isError);
    unsubscribePhase = feedbackPhase.subscribe((phase) => {
      if (phase === 'toast') resume('save-bar');
      else pause('save-bar');
    });
    const visibility = () => (document.hidden ? pause('document') : resume('document'));
    visibility();
    document.addEventListener('visibilitychange', visibility);
    publish();
    schedule();
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      controller.destroy();
    };
  });
  onDestroy(controller.destroy);
  return controller;
}
