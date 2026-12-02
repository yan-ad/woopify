import { onDestroy, onMount } from 'svelte';
import { feedbackPhase, setErrorToastVisible } from './feedback-portal';
import { get, writable } from 'svelte/store';
import { acquireToastViewport, publishToast, removeToast } from './toast-viewport';
import type { ToastController, ToastOptions, ToastState } from './toast-types';
export type { ToastController, ToastOptions, ToastState } from './toast-types';
let sequence = 0;
interface RecordState {
  current: ToastState;
  options: ToastOptions;
  remaining: number;
  started: number;
  timer?: ReturnType<typeof setTimeout>;
  pauses: Set<string>;
}

/** Call during initialization; distinct options.id values create independently managed toasts. */
export function useToast(defaults: ToastOptions = {}): ToastController {
  const ownerId = `woopify-toast-${++sequence}`;
  let latest = ownerId;
  const state = writable<ToastState>({
    id: ownerId,
    message: '',
    showing: false,
    dismissLabel: 'Dismiss notification',
    isError: false,
  });
  const records = new Map<string, RecordState>();
  let mounted = false,
    disposed = false;
  let release: (() => void) | undefined;
  let unsubscribePhase: (() => void) | undefined;
  function clear(record: RecordState) {
    clearTimeout(record.timer);
    record.timer = undefined;
  }
  function errors() {
    if (mounted)
      setErrorToastVisible(
        controller,
        [...records.values()].some((r) => r.current.showing && r.current.isError),
      );
  }
  function schedule(record: RecordState) {
    clear(record);
    if (!mounted || !record.current.showing || record.remaining <= 0 || record.pauses.size) return;
    record.started = Date.now();
    record.timer = setTimeout(() => controller.hide(record.current.id), record.remaining);
  }
  function pause(record: RecordState, reason: string) {
    if (record.pauses.has(reason)) return;
    if (record.timer !== undefined)
      record.remaining = Math.max(0, record.remaining - (Date.now() - record.started));
    clear(record);
    record.pauses.add(reason);
  }
  function resume(record: RecordState, reason: string) {
    if (!record.pauses.delete(reason)) return;
    if (
      !record.pauses.size &&
      record.current.showing &&
      record.remaining === 0 &&
      record.options.duration !== 0
    )
      controller.hide(record.current.id);
    else schedule(record);
  }
  function publish(record: RecordState) {
    if (record.current.id === latest) state.set(record.current);
    if (!mounted) return;
    publishToast({
      ...record.current,
      dismiss: () => {
        controller.hide(record.current.id);
        record.options.onDismiss?.();
      },
      activate: () => record.options.onAction?.(),
      pause: (reason) => pause(record, reason),
      resume: (reason) => resume(record, reason),
    });
  }
  const controller: ToastController = {
    get showing() {
      return [...records.values()].some((record) => record.current.showing);
    },
    state: { subscribe: state.subscribe },
    show(message, next = {}) {
      const options = { ...defaults, ...next };
      const id = options.id ?? `woopify-toast-${++sequence}`;
      if (disposed) return id;
      latest = id;
      const old = records.get(id);
      if (old) clear(old);
      const duration = options.duration ?? (options.loading ? 0 : 5000);
      const record: RecordState = {
        current: {
          id,
          message,
          showing: true,
          dismissLabel: options.dismissLabel ?? 'Dismiss notification',
          action: options.action,
          isError: options.isError ?? false,
          loading: options.loading ?? false,
        },
        options: { ...options, duration },
        remaining: Number.isFinite(duration) ? Math.max(0, duration) : 5000,
        started: 0,
        pauses: new Set(old?.current.showing ? old.pauses : []),
      };
      records.set(id, record);
      errors();
      if (mounted && get(feedbackPhase) !== 'toast') record.pauses.add('save-bar');
      if (mounted && document.hidden) record.pauses.add('document');
      publish(record);
      schedule(record);
      return id;
    },
    update(id, message, next = {}) {
      const record = records.get(id);
      if (disposed || !record) return;
      const { duration: _duration, ...previous } = record.options;
      const options = { ...previous, ...next, id };
      // A completed loading toast returns to normal auto-dismiss defaults.
      if (next.duration === undefined && !(record.current.loading && next.loading === false))
        options.duration = record.options.duration;
      controller.show(message, options);
      return id;
    },
    hide(target = latest) {
      const record = records.get(target);
      if (disposed || !record?.current.showing) return;
      clear(record);
      record.current = { ...record.current, showing: false };
      record.pauses.clear();
      publish(record);
      errors();
    },
    destroy(id) {
      if (disposed) return;
      if (id !== undefined) {
        const record = records.get(id);
        if (!record) return;
        clear(record);
        records.delete(id);
        removeToast(id);
        if (id === latest) state.set({ ...record.current, showing: false });
        errors();
        return;
      }
      disposed = true;
      unsubscribePhase?.();
      for (const record of records.values()) {
        clear(record);
        removeToast(record.current.id);
      }
      records.clear();
      if (mounted) setErrorToastVisible(controller, false);
      release?.();
      release = undefined;
    },
  };
  onMount(() => {
    if (disposed) return;
    mounted = true;
    release = acquireToastViewport();
    errors();
    unsubscribePhase = feedbackPhase.subscribe((phase) => {
      for (const record of records.values())
        if (phase === 'toast') resume(record, 'save-bar');
        else pause(record, 'save-bar');
    });
    const visibility = () => {
      for (const record of records.values())
        if (document.hidden) pause(record, 'document');
        else resume(record, 'document');
    };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    for (const record of records.values()) {
      publish(record);
      schedule(record);
    }
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      controller.destroy();
    };
  });
  onDestroy(() => controller.destroy());
  return controller;
}
