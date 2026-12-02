/** Delegate row background clicks only; preserve native control and selection behavior. */
export function delegateTableRow(event: MouseEvent, targetId: string | undefined, loading = false) {
  if (
    !targetId ||
    loading ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (
    !(event.target instanceof Element) ||
    event.target.closest(
      'a,button,input,select,textarea,label,[role="button"],[contenteditable]:not([contenteditable="false"])',
    )
  )
    return;
  if (window.getSelection()?.toString()) return;
  const row = event.currentTarget as HTMLTableRowElement;
  const control = [...row.querySelectorAll<HTMLElement>('[id]')].find(
    (element) => element.id === targetId,
  );
  if (
    !control ||
    !control.matches('a[href],button,input,[role="button"]') ||
    control.matches(':disabled,[aria-disabled="true"],[hidden]') ||
    control.closest('[inert]')
  )
    return;
  control.click();
}

export function installTableShortcuts(
  root: HTMLElement,
  options: () => {
    enabled: boolean;
    loading: boolean;
    next: boolean;
    previous: boolean;
    onnext: () => void;
    onprevious: () => void;
  },
) {
  const keydown = (event: KeyboardEvent) => {
    const config = options();
    if (
      !config.enabled ||
      config.loading ||
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')
    )
      return;
    if (
      document.querySelector(
        'dialog[open], [popover]:popover-open:not([data-woopify-feedback-portal])',
      )
    )
      return;
    const focused = target instanceof Element ? target.closest('[data-woopify-pagination]') : null;
    if (focused ? focused !== root : document.querySelector('[data-woopify-pagination]') !== root)
      return;
    if (event.key.toLowerCase() === 'k' && config.next) {
      event.preventDefault();
      config.onnext();
    } else if (event.key.toLowerCase() === 'j' && config.previous) {
      event.preventDefault();
      config.onprevious();
    }
  };
  document.addEventListener('keydown', keydown);
  return () => document.removeEventListener('keydown', keydown);
}
