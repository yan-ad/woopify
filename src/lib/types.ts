import type { Snippet } from 'svelte';
/** Styling is owned by the library. No DOM rest-prop forwarding. */
export interface LockedProps {
  class?: never;
  style?: never;
}
export interface ChildrenProps extends LockedProps {
  children?: Snippet;
  id?: string;
}
export type Tone = 'auto' | 'neutral' | 'info' | 'success' | 'warning' | 'critical' | 'caution';
export type Size = 'small' | 'base' | 'large';
export type Spacing =
  | 'none'
  | 'small-300'
  | 'small-200'
  | 'small-100'
  | 'small'
  | 'base'
  | 'large'
  | 'large-100'
  | 'large-200'
  | 'large-300'
  | 'large-400'
  | 'large-500';
export const spacing: Record<Spacing, string> = {
  none: '0',
  'small-300': '2px',
  'small-200': '4px',
  'small-100': '6px',
  small: '8px',
  base: '16px',
  large: '20px',
  'large-100': '24px',
  'large-200': '32px',
  'large-300': '40px',
  'large-400': '48px',
  'large-500': '64px',
};
export function safeHref(url?: string): string | undefined {
  if (!url) return url;
  const trimmed = url.trim();
  // URL parsing ignores ASCII tabs and newlines, including inside a scheme.
  // oxlint-disable-next-line no-control-regex -- Strip control characters before checking unsafe URL schemes.
  const normalized = trimmed.replace(/^[\u0000-\u0020]+/, '').replace(/[\t\n\r]/g, '');
  return /^(javascript|vbscript|data):/i.test(normalized) ? undefined : trimmed;
}
