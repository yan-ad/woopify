import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
import reference from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('uses the authored commandFor button as the only visible menu trigger', async () => {
  const example = reference.entries
    .find((e) => e.name === 'Menu')!
    .examples.find((e) => e.title === 'Add a basic actions menu')!;
  const { getByRole, container } = render(ExampleCard, {
    index: 0,
    example: { ...example, nodes: example.nodes as PreviewNode[] },
  });
  const trigger = getByRole('button', { name: 'Edit customer' });
  expect(trigger.querySelector('.menu-chevron svg')).not.toBeNull();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(container.querySelector('.trigger')).toBeNull();
  await fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
});
it('opens from trigger arrows and loops through menu buttons with Home/End', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  const example = reference.entries
    .find((e) => e.name === 'Menu')!
    .examples.find((e) => e.title === 'Add a basic actions menu')!;
  const { getByRole } = render(ExampleCard, {
    index: 0,
    example: { ...example, nodes: example.nodes as PreviewNode[] },
  });
  const trigger = getByRole('button', { name: 'Edit customer' });
  document.querySelectorAll('[popover]').forEach((panel) => panel.removeAttribute('popover'));
  trigger.focus();
  await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const first = getByRole('button', { name: 'Merge customer', hidden: true });
  const last = getByRole('button', { name: 'Delete customer', hidden: true });
  await waitFor(() => expect(first).toHaveFocus());
  await fireEvent.keyDown(first, { key: 'ArrowUp' });
  expect(last).toHaveFocus();
  await fireEvent.keyDown(last, { key: 'Home' });
  expect(first).toHaveFocus();
  await fireEvent.keyDown(first, { key: 'End' });
  expect(last).toHaveFocus();
  await fireEvent.keyDown(last, { key: 'Escape' });
  expect(trigger).toHaveFocus();
});
