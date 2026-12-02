import { mount, unmount } from 'svelte';
import Loading from '../components/overlays/Loading.svelte';

let host: HTMLDivElement | undefined;
let instance: ReturnType<typeof mount> | undefined;

let manual = false;
const navigations = new Set<symbol>();
function renderLoading(): void {
  const active = manual || navigations.size > 0;
  if (typeof document === 'undefined') return;
  if (!active) {
    const previous = instance;
    instance = undefined;
    host?.remove();
    host = undefined;
    if (previous) void unmount(previous);
    return;
  }
  if (host?.isConnected) return;
  const root = document.querySelector<HTMLElement>('.woopify-app-root');
  host = document.createElement('div');
  host.dataset.woopifyLoadingHost = '';
  (root ?? document.body).append(host);
  instance = mount(Loading, { target: host });
}

/** Internal navigation ownership is independent of the public manual boolean. */
export function beginNavigationLoading(): () => void {
  if (typeof document === 'undefined') return () => {};
  const token = Symbol();
  navigations.add(token);
  renderLoading();
  return () => {
    navigations.delete(token);
    renderLoading();
  };
}

/** App-level boolean loading state; call false in finally. Safe during SSR. */
function loading(active: boolean): void {
  if (typeof active !== 'boolean') throw new TypeError('woopify.loading expects a boolean.');
  if (typeof document === 'undefined') return;
  manual = active;
  renderLoading();
}

export const woopify = Object.freeze({ loading });
