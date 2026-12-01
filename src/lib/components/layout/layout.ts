import type { ChildrenProps, Spacing } from '../../types';
import { spacing } from '../../types';
import type { Action } from 'svelte/action';
export type Visibility = 'visible' | 'hidden' | 'exclusive';
export type LayoutRole =
  | 'main'
  | 'header'
  | 'footer'
  | 'section'
  | 'region'
  | 'aside'
  | 'navigation'
  | 'ordered-list'
  | 'list-item'
  | 'list-item-separator'
  | 'unordered-list'
  | 'separator'
  | 'status'
  | 'alert'
  | 'generic'
  | 'presentation'
  | 'none';
export interface BoxProps extends ChildrenProps {
  accessibilityLabel?: string;
  accessibilityRole?: LayoutRole;
  accessibilityVisibility?: Visibility;
  background?: 'transparent' | 'base' | 'subdued' | 'strong';
  blockSize?: string;
  inlineSize?: string;
  maxBlockSize?: string;
  maxInlineSize?: string;
  minBlockSize?: string;
  minInlineSize?: string;
  border?: string;
  borderColor?: '' | 'base' | 'subdued' | 'strong';
  borderRadius?: string;
  borderStyle?: string;
  borderWidth?: string;
  display?: 'auto' | 'none' | `@container${string}`;
  overflow?: 'visible' | 'hidden';
  padding?: Spacing | string;
  paddingBlock?: string;
  paddingInline?: string;
  paddingBlockStart?: string;
  paddingBlockEnd?: string;
  paddingInlineStart?: string;
  paddingInlineEnd?: string;
}
export function role(value: LayoutRole) {
  return (
    (
      {
        header: 'banner',
        footer: 'contentinfo',
        section: 'region',
        aside: 'complementary',
        navigation: 'navigation',
        'ordered-list': 'list',
        'unordered-list': 'list',
        'list-item': 'listitem',
        'list-item-separator': 'separator',
        generic: undefined,
      } as Record<string, string | undefined>
    )[value] ?? (value === 'generic' ? undefined : value)
  );
}
const colors: Record<string, string> = { base: '#e3e3e3', subdued: '#ebebeb', strong: '#8a8a8a' };
const radii: Record<string, string> = {
  none: '0',
  'small-200': '2px',
  'small-100': '4px',
  small: '6px',
  base: '8px',
  large: '12px',
  'large-100': '16px',
  'large-200': '24px',
};
const borders: Record<string, string> = {
  none: '0',
  'small-100': '1px',
  small: '1px',
  base: '1px',
  large: '2px',
  'large-100': '3px',
};
export function space(value: string) {
  return value
    .split(/\s+/)
    .map((v) => spacing[v as Spacing] ?? v)
    .join(' ');
}
function convert(key: string, value: string) {
  if (key.startsWith('padding') || key.includes('Gap') || key === 'gap') return space(value);
  if (key === 'background')
    return (
      (
        {
          transparent: 'transparent',
          base: '#ffffff',
          subdued: '#f7f7f7',
          strong: '#f1f1f1',
        } as Record<string, string>
      )[value] ?? value
    );
  if (key === 'borderColor') return colors[value] ?? value;
  if (key === 'borderRadius')
    return value
      .split(' ')
      .map((v) => radii[v] ?? v)
      .join(' ');
  if (key === 'borderWidth')
    return value
      .split(' ')
      .map((v) => borders[v] ?? v)
      .join(' ');
  if (key === 'border')
    return value === 'none'
      ? 'none'
      : value
          .split(' ')
          .map((v) => borders[v] ?? colors[v] ?? v)
          .join(' ') +
          (/(solid|dashed|dotted)/.test(value) ? '' : ' solid') +
          (/^(none|small-100|small|base|large|large-100)$/.test(value) ? ' #e3e3e3' : '');
  if (key === 'direction') return value === 'inline' ? 'row' : 'column';
  if (key === 'display' && value === 'auto') return '';
  return value;
}
export type LayoutStyles = Record<string, string | undefined>;
const cssProperty = (key: string) =>
  key === 'direction' ? 'flex-direction' : key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
const responsive = (value: string | undefined): value is string =>
  !!value?.startsWith('@container');

/** Basic prop styles are rendered on the server and updated declaratively by Svelte. */
export function layoutStyles(values: LayoutStyles): string {
  return Object.entries(values)
    .filter(([, value]) => !!value && !responsive(value))
    .map(([key, value]) => [cssProperty(key), convert(key, value!)])
    .filter(([, value]) => value !== '')
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
}

/** Only container-dependent values need client-side measurement. */
export const layout: Action<HTMLElement, LayoutStyles> = (node, initial) => {
  let values = initial;
  let observer: ResizeObserver | undefined;
  const container = node.parentElement?.closest('[data-query-container]') as HTMLElement | null;
  const target = container ?? node.parentElement;
  function apply() {
    const entries = Object.entries(values).filter(([, value]) => responsive(value));
    if (!entries.length) return;
    const width = target?.getBoundingClientRect().width ?? 0;
    for (const [key, raw] of entries) {
      const match = raw!.match(
        /^@container\s*\(\s*(?:inline-size|width)\s*(>=|<=|>|<)\s*([\d.]+)(px|rem)\s*\)\s*(.+),\s*(.+)$/,
      );
      let value = '';
      if (match) {
        const n =
          Number(match[2]) *
          (match[3] === 'rem'
            ? parseFloat(getComputedStyle(document.documentElement).fontSize)
            : 1);
        const yes =
          match[1] === '>'
            ? width > n
            : match[1] === '<'
              ? width < n
              : match[1] === '>='
                ? width >= n
                : width <= n;
        value = convert(key, yes ? match[4] : match[5]);
      }
      node.style.setProperty(cssProperty(key), value);
    }
  }
  function observe() {
    observer?.disconnect();
    observer = undefined;
    if (target && Object.values(values).some(responsive) && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(apply);
      observer.observe(target);
    }
  }
  apply();
  observe();
  return {
    update(next) {
      // Restore a new static value when a formerly responsive prop changes mode.
      for (const [key, value] of Object.entries(values)) {
        if (responsive(value) && !responsive(next[key])) {
          const replacement = next[key] ? convert(key, next[key]!) : '';
          if (replacement) node.style.setProperty(cssProperty(key), replacement);
          else node.style.removeProperty(cssProperty(key));
        }
      }
      values = next;
      apply();
      observe();
    },
    destroy() {
      observer?.disconnect();
    },
  };
};
