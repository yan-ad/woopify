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
  dateOrder?: 'DMY' | 'MDY';
  parseDates?: (raw: string) => string[] | undefined;
}
export interface DateFieldFilter extends Omit<DateRangeField, 'type'> {
  type: 'date';
}
export type FilterField = OptionsField | ValuesField | DateRangeField | DateFieldFilter;
export type FilterValues = Record<string, string[]>;
export interface FilterColumn {
  key: string;
  label: string;
  visible?: boolean;
  locked?: boolean;
}
export interface FilterViewToggle {
  key: string;
  label: string;
  checked?: boolean;
  disabled?: boolean;
  icon?: string;
}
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
  scopeOptions?: { value: string; label: string; disabled?: boolean }[];
  scope?: string;
  scopeLabel?: string;
  onscopeaction?: (value: string) => void;
  onscopechange?: (value: string) => void;
  viewOptions?: boolean;
  /** Opt-in positive integer sizes; at most five unique options are displayed. */
  rowsPerPageOptions?: number[];
  rowsPerPage?: number;
  rowsPerPageLabel?: string;
  onrowsperpagechange?: (size: number) => void;
  columns?: FilterColumn[];
  oncolumnschange?: (columns: FilterColumn[]) => void;
  sortOptions?: { value: string; label: string }[];
  sortBy?: string;
  onsortchange?: (value: string) => void;
  viewToggles?: FilterViewToggle[];
  onviewtogglechange?: (key: string, checked: boolean) => void;
  columnsLabel?: string;
  sortLabel?: string;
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
