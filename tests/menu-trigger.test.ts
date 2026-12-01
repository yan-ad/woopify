import { afterEach, expect, it } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
import reference from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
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
