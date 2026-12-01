interface Guard {
  showing: boolean;
  jiggle(): void;
}
const guards = new Set<Guard>();
let uninstall: (() => void) | undefined;

/** One set of browser listeners/history wrappers, regardless of utility instance count. */
export function registerSaveBarGuard(guard: Guard): () => void {
  guards.add(guard);
  uninstall ??= install();
  return () => {
    guards.delete(guard);
    if (!guards.size) {
      uninstall?.();
      uninstall = undefined;
    }
  };
}
function install() {
  const active = () => [...guards].filter((g) => g.showing);
  const block = () => {
    const list = active();
    list.forEach((g) => g.jiggle());
    return list.length > 0;
  };
  let acceptedURL = location.href;
  let acceptedState = history.state;
  const originalPush = history.pushState;
  const originalReplace = history.replaceState;
  const changedURL = (url?: string | URL | null) =>
    url != null && new URL(String(url), location.href).href !== location.href;
  const push: History['pushState'] = function (data, unused, url) {
    if (changedURL(url) && block()) return;
    originalPush.call(history, data, unused, url);
    acceptedURL = location.href;
    acceptedState = history.state;
  };
  const replace: History['replaceState'] = function (data, unused, url) {
    if (changedURL(url) && block()) return;
    originalReplace.call(history, data, unused, url);
    acceptedURL = location.href;
    acceptedState = history.state;
  };
  history.pushState = push;
  history.replaceState = replace;
  const click = (event: MouseEvent) => {
    const anchor = event.composedPath().find((n) => n instanceof HTMLAnchorElement) as
      | HTMLAnchorElement
      | undefined;
    if (
      !anchor?.href ||
      anchor.hasAttribute('download') ||
      anchor.target === '_blank' ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    if (anchor.href !== location.href && block()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };
  const escape = (event: KeyboardEvent) => {
    if (event.target instanceof Element && event.target.closest('.toast')) return;
    if (event.key === 'Escape' && block()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };
  const unload = (event: BeforeUnloadEvent) => {
    if (active().length) {
      event.preventDefault();
      event.returnValue = '';
    }
  };
  // Modern browsers cancel traversal before any router sees it. Other browsers use
  // the hash/popstate fallback below (URL restoration, not history-stack recovery).
  const navigation = (window as unknown as { navigation?: EventTarget }).navigation;
  const navigate = (event: Event) => {
    const e = event as Event & {
      canIntercept: boolean;
      hashChange: boolean;
      destination: { url: string };
      downloadRequest: string | null;
    };
    if (
      e.cancelable &&
      e.canIntercept &&
      e.destination.url !== location.href &&
      !e.downloadRequest &&
      block()
    )
      e.preventDefault();
  };
  const changed = (event: Event) => {
    if (location.href !== acceptedURL && block()) {
      originalReplace.call(history, acceptedState, '', acceptedURL);
      event.stopImmediatePropagation();
    } else {
      acceptedURL = location.href;
      acceptedState = history.state;
    }
  };
  document.addEventListener('click', click, true);
  window.addEventListener('keydown', escape, true);
  window.addEventListener('beforeunload', unload);
  window.addEventListener('popstate', changed, true);
  window.addEventListener('hashchange', changed, true);
  navigation?.addEventListener('navigate', navigate);
  return () => {
    if (history.pushState === push) history.pushState = originalPush;
    if (history.replaceState === replace) history.replaceState = originalReplace;
    document.removeEventListener('click', click, true);
    window.removeEventListener('keydown', escape, true);
    window.removeEventListener('beforeunload', unload);
    window.removeEventListener('popstate', changed, true);
    window.removeEventListener('hashchange', changed, true);
    navigation?.removeEventListener('navigate', navigate);
  };
}
