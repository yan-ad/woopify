const owners = new WeakMap<HTMLElement, { count: number; cleanup: () => void }>();
const wrappers = new WeakMap<HTMLElement, { count: number; restore: () => void }>();
function resetWrapper(root: HTMLElement) {
  const wrapper = root.closest<HTMLElement>('.wrap');
  if (!wrapper) return () => {};
  const existing = wrappers.get(wrapper);
  if (existing) existing.count++;
  else {
    const margins = Array.from(wrapper.style)
      .filter((property) => property === 'margin' || property.startsWith('margin-'))
      .map((property) => [
        property,
        wrapper.style.getPropertyValue(property),
        wrapper.style.getPropertyPriority(property),
      ]);
    const removeMargins = () => {
      for (const property of Array.from(wrapper.style))
        if (property === 'margin' || property.startsWith('margin-'))
          wrapper.style.removeProperty(property);
    };
    removeMargins();
    wrapper.style.setProperty('margin', '0', 'important');
    wrappers.set(wrapper, {
      count: 1,
      restore: () => {
        removeMargins();
        for (const [property, value, priority] of margins)
          wrapper.style.setProperty(property, value, priority);
      },
    });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const entry = wrappers.get(wrapper);
    if (entry && --entry.count === 0) {
      entry.restore();
      wrappers.delete(wrapper);
    }
  };
}
/** A removable stylesheet beats later WordPress CSS without overwriting existing inline styles. */
export function integrateWordPress(root: HTMLElement) {
  const restoreWrapper = resetWrapper(root);
  let released = false;
  const cleanup = (content?: HTMLElement) => () => {
    if (released) return;
    released = true;
    restoreWrapper();
    if (content) release(content);
  };
  const content = root.closest<HTMLElement>('#wpcontent');
  if (!content) return cleanup();
  const existing = owners.get(content);
  if (existing) {
    existing.count++;
    return cleanup(content);
  }
  const already = content.hasAttribute('data-woopify-app-content');
  content.setAttribute('data-woopify-app-content', '');
  const shell = content.closest<HTMLElement>('#wpwrap');
  const shellAlready = shell?.hasAttribute('data-woopify-app-shell');
  shell?.setAttribute('data-woopify-app-shell', '');
  const style = document.createElement('style');
  style.dataset.woopifyAppRootStyles = '';
  style.textContent = `#wpcontent[data-woopify-app-content] { padding-top: 0 !important; padding-bottom: 0 !important; padding-left: 0 !important; padding-right: 0 !important; background: #fff !important; }
#wpcontent[data-woopify-app-content] #wpbody, #wpcontent[data-woopify-app-content] #wpbody-content { background: #fff; }
#wpcontent[data-woopify-app-content] #wpbody-content { padding-top: 0; padding-bottom: 0; }
#wpwrap[data-woopify-app-shell] { background: #fff !important; }
#wpwrap[data-woopify-app-shell] #wpfooter { background: #fff; }
#wpwrap[data-woopify-app-shell]:has(#wpfooter) #wpcontent[data-woopify-app-content] #wpbody-content { padding-bottom: 65px; }`;
  document.head.append(style);
  owners.set(content, {
    count: 1,
    cleanup: () => {
      style.remove();
      if (!already) content.removeAttribute('data-woopify-app-content');
      if (!shellAlready) shell?.removeAttribute('data-woopify-app-shell');
    },
  });
  return cleanup(content);
}
function release(content: HTMLElement) {
  const entry = owners.get(content);
  if (entry && --entry.count === 0) {
    entry.cleanup();
    owners.delete(content);
  }
}

/** Hide WordPress notices outside the app without deleting or dismissing them. */
export function hideWordPressNotices(root: HTMLElement) {
  const content = root.closest<HTMLElement>('#wpcontent');
  if (!content) return () => {};
  const style = document.createElement('style');
  style.dataset.woopifyNoticeStyles = '';
  style.textContent = `#wpcontent:has(.woopify-app-root) :is(.notice, .update-nag, .updated, .error):not(.woopify-app-root *) { display: none !important; }`;
  document.head.append(style);
  return () => style.remove();
}
