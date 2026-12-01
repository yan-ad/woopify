import { writable } from 'svelte/store';
export const menuTargets = writable<Record<string, boolean>>({});
