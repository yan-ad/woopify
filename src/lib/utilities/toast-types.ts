import type { Readable } from 'svelte/store';

export interface ToastOptions {
  /** Auto-dismiss after this many milliseconds. Default 5000; 0 stays until dismissed. */
  duration?: number;
  action?: string;
  onAction?: () => void;
  isError?: boolean;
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
}
export interface ToastController {
  readonly showing: boolean;
  readonly state: Readable<ToastState>;
  /** Replaces this owner's current message and restarts its timer. */
  show(message: string, options?: ToastOptions): string;
  hide(id?: string): void;
  destroy(): void;
}
export interface ToastEntry extends ToastState {
  dismiss(): void;
  activate(): void;
  pause(reason: 'hover' | 'focus'): void;
  resume(reason: 'hover' | 'focus'): void;
}
