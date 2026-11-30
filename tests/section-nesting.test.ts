import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
afterEach(cleanup);
it('keeps top-level sections raised and nested sections flat without empty headers', () => {
  const { container } = render(PreviewTree, {
    node: {
      name: 'Section',
      props: {},
      children: [{ name: 'Section', props: {}, children: ['Nested content'] }],
    },
  });
  const sections = container.querySelectorAll('section');
  expect(sections).toHaveLength(2);
  expect(sections[0]).not.toHaveClass('nested');
  expect(sections[1]).toHaveClass('nested');
  expect(container.querySelector('section > header')).toBeNull();
});
