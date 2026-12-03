import type { Snippet } from 'svelte';
import type { Writable } from 'svelte/store';
export interface PageHeader {
  owner: symbol;
  heading?: string;
  breadcrumbActions?: Snippet;
  primaryAction?: Snippet;
  secondaryActions?: Snippet;
}
export const pageHeaderContext = Symbol.for('woopify-page-header');
export type PageHeaderContext = Writable<PageHeader | undefined>;

/** Prevent nested Pages from replacing their outer Page's AppRoot header. */
export const nestedPageContext = Symbol.for('woopify-nested-page');
