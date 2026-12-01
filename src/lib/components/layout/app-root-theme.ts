import { primaryTheme } from '../../theme';

const menuSelector =
  '#adminmenu li.wp-has-current-submenu a.wp-has-current-submenu, #adminmenu li.current a.menu-top, #adminmenu .wp-has-current-submenu .wp-submenu .wp-submenu-head';
const tokens = [
  '--woopify-primary',
  '--woopify-primary-foreground',
  '--woopify-primary-hover',
  '--woopify-primary-pressed',
];

export function wordpressPrimaryColor(): string | undefined {
  for (const element of document.querySelectorAll(menuSelector)) {
    const color = getComputedStyle(element).backgroundColor;
    const match = color.match(
      /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/,
    );
    if (!match || (match[4] !== undefined && Number(match[4]) < 1)) continue;
    return (
      '#' +
      match
        .slice(1, 4)
        .map((c) => Math.round(Number(c)).toString(16).padStart(2, '0'))
        .join('')
    );
  }
}

/** Scope inherited theme tokens to this app without changing WordPress's own colors. */
export function installAppRootTheme(root: HTMLElement, color: () => string | undefined) {
  const previous = tokens.map((token) => [token, root.style.getPropertyValue(token)]);
  let last: string | undefined;
  const update = () => {
    const selected = color();
    const source = selected === 'auto' ? wordpressPrimaryColor() : selected;
    if (source === last) return;
    last = source;
    if (!source || !/^#[\da-f]{6}$/i.test(source)) {
      for (const [token, value] of previous) {
        if (value) root.style.setProperty(token, value);
        else root.style.removeProperty(token);
      }
      return;
    }
    const theme = primaryTheme(source);
    [theme.primary, theme.foreground, theme.hover, theme.pressed].forEach((value, index) =>
      root.style.setProperty(tokens[index], value),
    );
  };
  const observer = new MutationObserver((records) => {
    if (
      records.some((record) => !(record.target instanceof Element) || !root.contains(record.target))
    )
      update();
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  });
  observer.observe(document.head, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['href', 'media', 'disabled'],
  });
  document.addEventListener('load', update, true);
  document.addEventListener('transitionend', update, true);
  update();
  return {
    update,
    destroy() {
      observer.disconnect();
      document.removeEventListener('load', update, true);
      document.removeEventListener('transitionend', update, true);
      for (const [token, value] of previous) {
        if (value) root.style.setProperty(token, value);
        else root.style.removeProperty(token);
      }
    },
  };
}
