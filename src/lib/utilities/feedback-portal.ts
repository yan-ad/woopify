import { beginFeedbackMorph } from './feedback-motion';
import { writable } from 'svelte/store';
export const feedbackPhase = writable<'toast' | 'save' | 'switching'>('toast');
let host: HTMLDivElement | undefined;
let owners = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const saves = new Set<object>();
const errors = new Set<object>();
let target: 'toast' | 'save' = 'toast';
let morph: ReturnType<typeof beginFeedbackMorph>;
export function setSaveBarVisible(owner: object, visible: boolean) {
  if (visible) saves.add(owner);
  else saves.delete(owner);
  reconcile();
}
export function setErrorToastVisible(owner: object, visible: boolean) {
  if (visible) errors.add(owner);
  else errors.delete(owner);
  reconcile();
}
function reconcile() {
  const next = saves.size && !errors.size ? 'save' : 'toast';
  if (next === target) return;
  morph?.cancel();
  morph = beginFeedbackMorph(host);
  target = next;
  clearTimeout(timer);
  feedbackPhase.set('switching');
  timer = setTimeout(
    () => {
      feedbackPhase.set(target);
      morph?.finish();
    },
    morph ? 0 : 240,
  );
}
/** Shared manual top-layer portal for both feedback utilities. */
export function acquireFeedbackPortal() {
  if (!owners++) {
    host = document.createElement('div');
    host.dataset.woopifyFeedbackPortal = '';
    Object.assign(host.style, {
      position: 'fixed',
      inset: '0',
      margin: '0',
      padding: '0',
      border: '0',
      background: 'transparent',
      pointerEvents: 'none',
      overflow: 'visible',
      width: 'auto',
      height: 'auto',
      zIndex: '10000',
    });
    document.body.append(host);
    if (host.showPopover) {
      host.setAttribute('popover', 'manual');
      host.showPopover();
    }
  }
  let released = false;
  return {
    target: host!,
    release() {
      if (released) return;
      released = true;
      if (--owners === 0) {
        morph?.cancel();
        morph = undefined;
        clearTimeout(timer);
        timer = undefined;
        saves.clear();
        errors.clear();
        target = 'toast';
        feedbackPhase.set('toast');
        host?.remove();
        host = undefined;
      }
    },
  };
}
