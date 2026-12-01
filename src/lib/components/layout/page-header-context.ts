import type { Snippet } from 'svelte';
import type { Writable } from 'svelte/store';
export interface PageHeader {
  owner: symbol;
  heading?: string;
  breadcrumbActions?: Snippet;
  primaryAction?: Snippet;
  secondaryActions?: Snippet;
}
export const pageHeaderContext = Symbol('woopify-page-header');
export type PageHeaderContext = Writable<PageHeader | undefined>;
