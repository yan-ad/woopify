import catalog from './catalog.json';
const routes = new Set([
  ...catalog.map((entry) => entry.slug),
  'getting-started',
  'overview',
  'compatibility',
  'app-root',
  'data-table',
  'save-bar',
  'loading',
  'pin-input',
  'stepper',
  'collapsible',
  'credit-debit-field',
  'map-picker',
  'map-picker-iframe',
  'toast',
]);
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export function docsHref(route: string) {
  return `${base}/${route}`;
}
export function docsRoute(pathname: string): string | undefined {
  const path = pathname.slice(base.length).replace(/^\/|\/$/g, '');
  return pathname.startsWith(`${base}/`) && (!path || routes.has(path))
    ? path || 'getting-started'
    : undefined;
}
export function installDocsRouter(render: (route: string) => void) {
  const read = () => {
    const legacy = location.hash.slice(1);
    let route = docsRoute(location.pathname) ?? 'getting-started';
    if (routes.has(legacy)) {
      history.replaceState(history.state, '', docsHref(legacy));
      route = docsRoute(location.pathname) ?? route;
    }
    if (route === 'overview' || route === 'compatibility') {
      history.replaceState(history.state, '', docsHref('getting-started'));
      route = 'getting-started';
    }
    render(route);
  };
  const click = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement) as
      | HTMLAnchorElement
      | undefined;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !docsRoute(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    event.preventDefault();
    history.pushState(history.state, '', url);
    if (location.href !== url.href) return;
    read();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  document.addEventListener('click', click);
  window.addEventListener('popstate', read);
  window.addEventListener('hashchange', read);
  read();
  return () => {
    document.removeEventListener('click', click);
    window.removeEventListener('popstate', read);
    window.removeEventListener('hashchange', read);
  };
}
