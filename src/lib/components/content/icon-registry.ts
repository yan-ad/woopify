import type { Component } from 'svelte';
import { writable, type Readable } from 'svelte/store';
export type IconRegistry = Readonly<Record<string, Component<any>>>;
export const iconRegistryContext = Symbol('woopify-icons');
export type IconRegistryStore = Readable<IconRegistry>;
export const configuredIcons = writable<IconRegistry>({});
/** Configure application-owned icons before mounting. Prefer IconProvider for SSR isolation. */
export function configureIcons(icons: IconRegistry) {
  configuredIcons.set(icons);
}
