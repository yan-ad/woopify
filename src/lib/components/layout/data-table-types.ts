import type { Snippet } from 'svelte';
import type { LockedProps, Tone } from '../../types';
import type { FilterField, FilterValues } from './filter-bar-types';
import type { IconSource } from '../content/icon-source';
export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor?: keyof T | ((row: T) => unknown);
  /** Minimum column width in pixels; grows to fit rendered header and cell content. */
  size?: number;
  sortable?: boolean;
  hidden?: boolean;
  align?: 'start' | 'end' | 'center';
  cell?: Snippet<[{ row: T; value: unknown }]>;
  format?: (value: unknown, row: T) => string;
  badge?: (value: unknown, row: T) => { label: string; tone?: Tone; icon?: IconSource };
}
export interface DataTableAction<T> {
  label: string;
  icon?: IconSource;
  tone?: 'auto' | 'critical';
  disabled?: boolean | ((row: T) => boolean);
  onClick: (row: T) => void;
}
export interface DataTableSort {
  id: string;
  desc: boolean;
}
export interface DataTablePagination {
  pageIndex: number;
  pageSize: number;
}
export interface DataTableProps<T> extends LockedProps {
  id?: string;
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  accessibilityLabel?: string;
  selectable?: boolean;
  /** Disable only the selection checkbox for matching rows; select-all skips them. */
  rowSelectionDisabled?: boolean | ((row: T) => boolean);
  selectedIds?: string[];
  onselectionchange?: (ids: string[], rows: T[]) => void;
  rowActions?: DataTableAction<T>[];
  rowActionsLabel?: string;
  /** Inline content in the generated end-pinned action column; takes precedence over rowActions. */
  rowActionsCell?: Snippet<[{ row: T }]>;
  filters?: FilterField[];
  filterValues?: FilterValues;
  onfilterchange?: (values: FilterValues) => void;
  filterRow?: (row: T, values: FilterValues) => boolean;
  showFilterBar?: boolean;
  viewOptions?: boolean;
  /** Keep the first data column fixed, exclude it from column options and disable its sorting. */
  lockFirstColumn?: boolean;
  /** Opt-in rows-per-page choices in column options (maximum five). */
  rowsPerPageOptions?: number[];
  rowsPerPageLabel?: string;
  sorting?: DataTableSort[];
  onsortingchange?: (sorting: DataTableSort[]) => void;
  pagination?: DataTablePagination;
  onpaginationchange?: (pagination: DataTablePagination) => void;
  /** Server mode receives already-filtered/sorted/paginated data; connect callbacks to your query. */
  manual?: boolean;
  rowCount?: number;
  loading?: boolean;
  error?: string;
  emptyHeading?: string;
  /** App-registered icon name or component shown above the empty-state heading. Defaults to search. */
  emptyIcon?: IconSource;
  emptyDescription?: string;
  /** Label for the empty-state action that clears search/filters and resets pagination. */
  emptyActionLabel?: string;
  /** ID of an interactive descendant, or a per-row target ID. */
  clickDelegate?: string | ((row: T) => string | undefined);
  rowHref?: (row: T) => string;
  onrowclick?: (row: T) => void;
  toolbar?: Snippet;
}
