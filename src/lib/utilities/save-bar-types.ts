import type { Readable } from 'svelte/store';

export interface SaveBarOptions {
  id?: string;
  message?: string;
  saveLabel?: string;
  discardLabel?: string;
  /** Return false to keep the bar visible (for example, failed form validation). */
  onSave?: () => void | boolean | Promise<void | boolean>;
  onDiscard?: () => void | boolean | Promise<void | boolean>;
  onError?: (error: unknown) => void;
}
export interface SaveBarState {
  showing: boolean;
  pending: 'save' | 'discard' | null;
  error: string;
  jiggle: number;
  options: SaveBarOptions;
}
export interface SaveBarController {
  readonly id: string;
  readonly showing: boolean;
  readonly loading: boolean;
  readonly state: Readable<SaveBarState>;
  show(): Promise<void>;
  hide(): Promise<void>;
  toggle(): Promise<void>;
  save(): Promise<boolean>;
  discard(): Promise<boolean>;
  /** Wait for save, discard, or an explicit hide before proceeding. Rejects on destroy. */
  leaveConfirmation(): Promise<void>;
  /** For routers which change application state without a browser navigation event. */
  guardNavigation(navigate: () => void | Promise<void>): Promise<boolean>;
  update(options: Partial<SaveBarOptions>): void;
  jiggle(): void;
  destroy(): void;
}
