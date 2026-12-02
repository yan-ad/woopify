import type { Readable } from 'svelte/store';

export interface ToastOptions {
  /** Omit to generate a new stacked toast; reuse an explicit ID to update it. */
  id?: string;
  /** Auto-dismiss after this many milliseconds. Default 5000; 0 stays until dismissed. */
  duration?: number;
  action?: string;
  onAction?: () => void;
  isError?: boolean;
  /** Show the shared spinner; stays visible by default unless duration is supplied. */
  loading?: boolean;
  dismissLabel?: string;
  onDismiss?: () => void;
}
export interface ToastState {
  id: string;
  message: string;
  showing: boolean;
  dismissLabel: string;
  action?: string;
  isError: boolean;
  loading?: boolean;
}
export interface ToastController {
  readonly showing: boolean;
  readonly state: Readable<ToastState>;
  /** Distinct options.id values stack; reusing an ID updates that toast and its timer. */
  show(message: string, options?: ToastOptions): string;
  /** Update an existing ID without adding a new card. */
  update(id: string, message: string, options?: Omit<ToastOptions, 'id'>): string | undefined;
  hide(id?: string): void;
  /** Remove one toast immediately; without an ID, dispose the controller and all its toasts. */
  destroy(id?: string): void;
}
export interface ToastEntry extends ToastState {
  dismiss(): void;
  activate(): void;
  pause(reason: 'hover' | 'focus' | 'stack'): void;
  resume(reason: 'hover' | 'focus' | 'stack'): void;
}
