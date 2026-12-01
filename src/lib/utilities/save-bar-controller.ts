import { onDestroy, onMount, tick } from 'svelte';
import { get, writable } from 'svelte/store';
import { feedbackPhase, setSaveBarVisible } from './feedback-portal';
import { registerSaveBarGuard } from './save-bar-navigation';
import type { SaveBarController, SaveBarOptions, SaveBarState } from './save-bar-types';
export type { SaveBarController, SaveBarOptions, SaveBarState } from './save-bar-types';

/** Call during Svelte component initialization; mounting and teardown are automatic. */
export function createSaveBarController(options: SaveBarOptions = {}): SaveBarController {
  let value: SaveBarState = { showing: false, pending: null, error: '', jiggle: 0, options };
  const store = writable(value);
  const set = (patch: Partial<SaveBarState>) => {
    value = { ...value, ...patch };
    store.set(value);
    if (mounted) setSaveBarVisible(controller, value.showing);
  };
  let disposed = false;
  const waiters = new Set<{ resolve(): void; reject(error: Error): void }>();
  let detach: (() => void) | undefined;
  let unsubscribePhase: (() => void) | undefined;
  const guarded = () => value.showing && get(feedbackPhase) !== 'toast';
  let mounted = false;
  async function perform(action: 'save' | 'discard') {
    if (disposed || value.pending || !value.showing) return false;
    set({ pending: action, error: '' });
    try {
      const result = await (action === 'save'
        ? value.options.onSave?.()
        : value.options.onDiscard?.());
      if (disposed) return false;
      if (result === false) {
        set({ pending: null });
        controller.jiggle();
        return false;
      }
      set({ showing: false, pending: null, error: '' });
      await tick();
      waiters.forEach((w) => w.resolve());
      waiters.clear();
      return true;
    } catch (error) {
      if (!disposed) {
        set({
          pending: null,
          error:
            error instanceof Error
              ? error.message
              : 'Unable to complete this action. Please try again.',
        });
        controller.jiggle();
        value.options.onError?.(error);
      }
      return false;
    }
  }
  const controller: SaveBarController = {
    id: options.id ?? '',
    get showing() {
      return value.showing;
    },
    get loading() {
      return value.pending !== null;
    },
    state: { subscribe: store.subscribe },
    async show() {
      if (!disposed) {
        set({ showing: true, error: '' });
        await tick();
      }
    },
    async hide() {
      if (disposed || value.pending) return;
      set({ showing: false, error: '' });
      await tick();
      waiters.forEach((w) => w.resolve());
      waiters.clear();
    },
    async toggle() {
      if (value.showing) await controller.hide();
      else await controller.show();
    },
    save: () => perform('save'),
    discard: () => perform('discard'),
    leaveConfirmation() {
      if (disposed) return Promise.reject(new DOMException('Save bar destroyed', 'AbortError'));
      if (!guarded()) return Promise.resolve();
      controller.jiggle();
      return new Promise<void>((resolve, reject) => waiters.add({ resolve, reject }));
    },
    async guardNavigation(navigate) {
      if (guarded()) {
        controller.jiggle();
        return false;
      }
      await navigate();
      return true;
    },
    update(next) {
      if (!disposed) set({ options: { ...value.options, ...next } });
    },
    jiggle() {
      if (!disposed && value.showing) set({ jiggle: value.jiggle + 1 });
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      unsubscribePhase?.();
      unsubscribePhase = undefined;
      detach?.();
      detach = undefined;
      set({ showing: false, pending: null });
      waiters.forEach((w) => w.reject(new DOMException('Save bar destroyed', 'AbortError')));
      waiters.clear();
      setSaveBarVisible(controller, false);
      mounted = false;
    },
  };
  onMount(() => {
    if (disposed) return;
    mounted = true;
    setSaveBarVisible(controller, value.showing);
    detach = registerSaveBarGuard({
      get showing() {
        return guarded();
      },
      jiggle: controller.jiggle,
    });
    unsubscribePhase = feedbackPhase.subscribe((phase) => {
      if (phase === 'toast') {
        waiters.forEach((w) => w.resolve());
        waiters.clear();
      }
    });
    return controller.destroy;
  });
  onDestroy(controller.destroy);
  return controller;
}
