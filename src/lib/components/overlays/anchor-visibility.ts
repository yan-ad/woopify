/** True while an anchor remains visible in the viewport and its clipping ancestors. */
export function isAnchorVisible(anchor: HTMLElement): boolean {
  if (!anchor.isConnected) return false;
  if (
    typeof anchor.checkVisibility === 'function' &&
    !anchor.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })
  )
    return false;
  let left = 0,
    top = 0,
    right = window.innerWidth,
    bottom = window.innerHeight;
  for (let node: HTMLElement | null = anchor; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (
      node.hidden ||
      node.inert ||
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.visibility === 'collapse' ||
      style.opacity === '0'
    )
      return false;
    if (node !== anchor) {
      const rect = node.getBoundingClientRect();
      if (/(auto|scroll|hidden|clip)/.test(style.overflowX || style.overflow)) {
        left = Math.max(left, rect.left);
        right = Math.min(right, rect.right);
      }
      if (/(auto|scroll|hidden|clip)/.test(style.overflowY || style.overflow)) {
        top = Math.max(top, rect.top);
        bottom = Math.min(bottom, rect.bottom);
      }
    }
  }
  const rect = anchor.getBoundingClientRect();
  // Layout-less environments cannot provide geometry; CSS visibility still applies above.
  if (!rect.width && !rect.height && typeof anchor.checkVisibility !== 'function') return true;
  return rect.right > left && rect.left < right && rect.bottom > top && rect.top < bottom;
}

/** Observe removal, ancestor visibility changes and clipping without polling. */
export function observeAnchor(anchor: HTMLElement, update: () => void): () => void {
  const intersection =
    typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(update);
  intersection?.observe(anchor);
  const mutation = new MutationObserver(update);
  for (let node: HTMLElement | null = anchor; node; node = node.parentElement)
    mutation.observe(node, {
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'inert'],
      childList: true,
    });
  return () => {
    intersection?.disconnect();
    mutation.disconnect();
  };
}
