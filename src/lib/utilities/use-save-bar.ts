import { mount, onDestroy, onMount, tick, unmount } from 'svelte';
import { get, writable } from 'svelte/store';
import { acquireFeedbackPortal, feedbackPhase, setSaveBarVisible } from './feedback-portal';
import SaveBar from '../components/overlays/SaveBar.svelte';
import { registerSaveBarGuard } from './save-bar-navigation';
import type { SaveBarController, SaveBarOptions, SaveBarState } from './save-bar-types';
export type { SaveBarController, SaveBarOptions, SaveBarState } from './save-bar-types';

/** Call during Svelte component initialization; mounting and teardown are automatic. */
export function useSaveBar(options: SaveBarOptions = {}): SaveBarController {
  let value: SaveBarState = { showing: false, pending: null, error: '', jiggle: 0, options };
  const store = writable(value);
  const set = (patch: Partial<SaveBarState>) => {
    value = { ...value, ...patch };
    store.set(value);
    if (host) setSaveBarVisible(controller, value.showing);
  };
  let disposed = false;
  const waiters = new Set<{ resolve(): void; reject(error: Error): void }>();
  let detach: (() => void) | undefined;
  let unsubscribePhase: (() => void) | undefined;
  const guarded = () => value.showing && get(feedbackPhase) !== 'toast';
  let host: HTMLDivElement | undefined;
  let releasePortal: (() => void) | undefined;
  let component: ReturnType<typeof mount> | undefined;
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
      if (component) void unmount(component);
      setSaveBarVisible(controller, false);
      host?.remove();
      releasePortal?.();
      releasePortal = undefined;
      host = undefined;
      component = undefined;
    },
  };
  onMount(() => {
    if (disposed) return;
    host = document.createElement('div');
    host.dataset.woopifySaveBarHost = '';
    const portal = acquireFeedbackPortal();
    releasePortal = portal.release;
    portal.target.append(host);
    setSaveBarVisible(controller, value.showing);
    component = mount(SaveBar, { target: host, props: { controller } });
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
