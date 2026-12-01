import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
import reference from '../src/docs/reference-examples.json';
import type { PreviewNode } from '../src/docs/playground-model';
afterEach(cleanup);
it('previews and documents both spacing variants for grouped icon buttons', () => {
  const example = reference.entries
    .find((entry) => entry.name === 'ButtonGroup')!
    .examples.find((item) => item.title === 'Add icons to grouped buttons')!;
  const { container } = render(ExampleCard, {
    index: 0,
    example: { ...example, nodes: example.nodes as PreviewNode[] },
  });
  expect(container.querySelectorAll('.example-preview [role="group"]')).toHaveLength(2);
  expect(
    container.querySelector('.example-preview [data-gap="base"]')?.querySelectorAll('button'),
  ).toHaveLength(3);
  expect(
    container.querySelector('.example-preview [data-gap="none"]')?.querySelectorAll('button'),
  ).toHaveLength(3);
  expect(container.querySelector('code')).toHaveTextContent('gap={"none"}');
});
