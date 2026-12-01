import type { Snippet } from 'svelte';
import type { LockedProps } from '../../types';
export interface FilterOption {
  value: string;
  label: string;
  keywords?: string[];
}
interface FieldBase {
  key: string;
  label: string;
}
export interface OptionsField extends FieldBase {
  type: 'options';
  options: FilterOption[];
  searchable?: boolean;
}
export interface ValuesField extends FieldBase {
  type: 'values';
  spaced?: boolean;
  match?: (raw: string) => boolean;
}
export interface DateRangeField extends FieldBase {
  type: 'dateRange';
  allow?: string;
}
export type FilterField = OptionsField | ValuesField | DateRangeField;
export type FilterValues = Record<string, string[]>;
export interface FilterBarProps extends LockedProps {
  id?: string;
  fields: FilterField[];
  values?: FilterValues;
  onchange?: (values: FilterValues, changedKey: string | null) => void;
  onclear?: () => void;
  label?: string;
  placeholder?: string;
  placeholderMore?: string;
  shortcut?: boolean;
  clearable?: boolean;
  scopeOptions?: { value: string; label: string }[];
  scope?: string;
  scopeLabel?: string;
  onscopechange?: (value: string) => void;
  viewLabel?: string;
  onviewchange?: (expanded: boolean) => void;
  leading?: Snippet;
  actions?: Snippet;
  formatValue?: (field: FilterField, values: string[]) => string;
}
export function splitValues(raw: string, spaced = false) {
  return raw
    .split(spaced ? /[\n,;]+/ : /[\s,;]+/)
    .map((v) => v.trim())
    .filter(Boolean);
}
