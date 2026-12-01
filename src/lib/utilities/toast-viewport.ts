import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import { acquireFeedbackPortal } from './feedback-portal';
import ToastViewport from '../components/overlays/ToastViewport.svelte';
import type { ToastEntry } from './toast-types';

export const toastEntries = writable<ToastEntry[]>([]);
let owners = 0;
let releasePortal: (() => void) | undefined;
let host: HTMLDivElement | undefined;
let instance: ReturnType<typeof mount> | undefined;

export function acquireToastViewport() {
  if (!owners++) {
    host = document.createElement('div');
    host.dataset.woopifyToastHost = '';
    const portal = acquireFeedbackPortal();
    releasePortal = portal.release;
    portal.target.append(host);
    instance = mount(ToastViewport, { target: host });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--owners === 0) {
      if (instance) void unmount(instance);
      host?.remove();
      releasePortal?.();
      releasePortal = undefined;
      host = undefined;
      instance = undefined;
      toastEntries.set([]);
    }
  };
}
export function publishToast(entry: ToastEntry) {
  toastEntries.update((entries) => {
    const index = entries.findIndex((item) => item.id === entry.id);
    if (index < 0) return [...entries, entry];
    return entries.map((item) => (item.id === entry.id ? entry : item));
  });
}
export function removeToast(id: string) {
  toastEntries.update((entries) => entries.filter((item) => item.id !== id));
}
