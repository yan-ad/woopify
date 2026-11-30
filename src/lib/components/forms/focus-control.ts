type FocusableControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Decorative field chrome focuses its control; embedded actions keep their own behavior. */
export function focusControl(node: HTMLElement, getControl: () => FocusableControl | undefined) {
  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const control = getControl();
    if (!control || control.disabled) return;
    const interactive = event.target.closest(
      'button, a[href], input, textarea, select, label, summary, [tabindex], [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])',
    );
    if (interactive && node.contains(interactive)) return;
    control.focus();
  };
  node.addEventListener('click', click);
  return { destroy: () => node.removeEventListener('click', click) };
}
