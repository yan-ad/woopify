const owners = new WeakMap<HTMLElement, { count: number; cleanup: () => void }>();
/** A removable stylesheet beats later WordPress CSS without overwriting existing inline styles. */
export function integrateWordPress(root: HTMLElement) {
  const content = root.closest<HTMLElement>('#wpcontent');
  if (!content) return () => {};
  const existing = owners.get(content);
  if (existing) {
    existing.count++;
    return () => release(content);
  }
  const already = content.hasAttribute('data-woopify-app-content');
  content.setAttribute('data-woopify-app-content', '');
  const style = document.createElement('style');
  style.dataset.woopifyAppRootStyles = '';
  style.textContent = `#wpcontent[data-woopify-app-content] { padding-top: 0 !important; padding-bottom: 0 !important; padding-left: 0 !important; padding-right: 0 !important; background: #fff !important; }
#wpcontent[data-woopify-app-content] #wpbody, #wpcontent[data-woopify-app-content] #wpbody-content { background: #fff; }
#wpcontent[data-woopify-app-content] #wpbody-content { padding-top: 0; padding-bottom: 0; }`;
  document.head.append(style);
  owners.set(content, {
    count: 1,
    cleanup: () => {
      style.remove();
      if (!already) content.removeAttribute('data-woopify-app-content');
    },
  });
  return () => release(content);
}
function release(content: HTMLElement) {
  const entry = owners.get(content);
  if (entry && --entry.count === 0) {
    entry.cleanup();
    owners.delete(content);
  }
}
