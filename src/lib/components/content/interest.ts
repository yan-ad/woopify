import type { Action } from 'svelte/action';
import { interest } from '../actions/commands';

/** Shares the command event protocol without adding button semantics to content. */
export const interestTarget: Action<HTMLElement, string | undefined> = (node, initial) => {
  let id = initial;
  let hovered = false;
  let focused = false;
  let open = false;
  const sync = () => {
    const next = hovered || focused;
    if (next !== open) {
      open = next;
      interest(id, open, node);
    }
  };
  const enter = () => {
    hovered = true;
    sync();
  };
  const leave = () => {
    hovered = false;
    sync();
  };
  const focus = () => {
    focused = true;
    sync();
  };
  const blur = () => {
    focused = false;
    sync();
  };
  node.addEventListener('pointerenter', enter);
  node.addEventListener('pointerleave', leave);
  node.addEventListener('focus', focus);
  node.addEventListener('blur', blur);
  return {
    update(next) {
      if (id === next) return;
      if (open) interest(id, false, node);
      id = next;
      if (open) interest(id, true, node);
    },
    destroy() {
      if (open) interest(id, false, node);
      node.removeEventListener('pointerenter', enter);
      node.removeEventListener('pointerleave', leave);
      node.removeEventListener('focus', focus);
      node.removeEventListener('blur', blur);
    },
  };
};
