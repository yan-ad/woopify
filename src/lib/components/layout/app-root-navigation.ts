/** Bare WordPress page identifiers become real admin links, including open-in-new-tab. */
export function wordpressPageHref(href: string): string {
  return /^[a-z0-9][a-z0-9_-]*$/i.test(href) ? `admin.php?page=${encodeURIComponent(href)}` : href;
}

export interface AppRootNavigationOptions {
  pages: readonly string[];
  navigate: (page: string, url: URL) => void | Promise<void>;
}

/** Delegation also covers the WordPress sidebar outside the Svelte mount point. */
export function installAppRootNavigation(options: () => AppRootNavigationOptions | undefined) {
  const click = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const anchor = event.composedPath().find((node) => node instanceof HTMLAnchorElement) as
      | HTMLAnchorElement
      | undefined;
    if (
      !anchor ||
      anchor.hasAttribute('download') ||
      (anchor.target && anchor.target !== '_self') ||
      anchor.hasAttribute('data-native-navigation')
    )
      return;
    const config = options();
    if (!config) return;
    const raw = anchor.getAttribute('href');
    if (!raw) return;
    const url = new URL(wordpressPageHref(raw), location.href);
    // Only the current site's admin.php endpoint is eligible, never an arbitrary external URL.
    const adminPath = new URL('admin.php', location.href).pathname;
    const page = url.searchParams.get('page');
    if (
      url.origin !== location.origin ||
      url.pathname !== adminPath ||
      !page ||
      !config.pages.includes(page)
    )
      return;
    event.preventDefault();
    // The router owns route state and the URL, e.g. goto(url.pathname + url.search).
    // Do not mutate history here: doing so alone cannot render another Svelte route.
    void config.navigate(page, url);
  };
  document.addEventListener('click', click);
  return () => document.removeEventListener('click', click);
}
