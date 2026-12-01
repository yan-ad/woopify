import type { IconSource } from '../content/icon-source';
import type { Snippet } from 'svelte';
import type { LockedProps } from '../../types';
export type Content = string | Snippet;
export interface BaseProps extends LockedProps {
  id?: string;
  label?: Content;
  labelAccessibilityVisibility?: 'visible' | 'exclusive';
  accessibilityLabel?: string;
  details?: Content;
  error?: Content;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
}
export interface FieldProps extends BaseProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  autocomplete?: string;
  maxLength?: number;
  minLength?: number;
  prefix?: string;
  suffix?: string;
  icon?: IconSource;
  accessory?: Snippet;
  min?: number | string;
  max?: number | string;
  step?: number | 'any';
  inputMode?: 'text' | 'decimal' | 'numeric' | 'email' | 'url' | 'search' | 'tel' | 'none';
  rows?: number;
  currencyCode?: string;
  locale?: string;
  alpha?: boolean;
  allow?: string;
  disallow?: string;
  allowDays?: string;
  disallowDays?: string;
  view?: string;
  defaultView?: string;
  oninput?: (event: Event) => void;
  onchange?: (event: Event) => void;
  onfocus?: (event: FocusEvent) => void;
  onblur?: (event: FocusEvent) => void;
  oninvalid?: (event: Event) => void;
  onviewchange?: (event: CustomEvent<string>) => void;
}
export function resetControl(node: HTMLElement, reset: () => void) {
  const form = node.closest('form');
  const handler = (event: Event) => {
    queueMicrotask(() => {
      if (!event.defaultPrevented) reset();
    });
  };
  form?.addEventListener('reset', handler);
  return {
    destroy() {
      form?.removeEventListener('reset', handler);
    },
  };
}
export function dateAllowed(
  value: string,
  allow = '',
  disallow = '',
  allowDays = '',
  disallowDays = '',
) {
  const matches = (rule: string) =>
    rule.split(',').some((part) => {
      const p = part.trim();
      if (!p) return false;
      if (!p.includes('--')) return value.startsWith(p);
      const [a, b] = p.split('--');
      return (!a || value >= a) && (!b || value.slice(0, b.length) <= b);
    });
  const day = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][
    new Date(value + 'T12:00:00').getDay()
  ];
  const days = (s: string) =>
    s
      .toLowerCase()
      .split(',')
      .map((x) => x.trim());
  return (
    (!allow || matches(allow)) &&
    (!disallow || !matches(disallow)) &&
    (!allowDays || days(allowDays).includes(day)) &&
    (!disallowDays || !days(disallowDays).includes(day))
  );
}
