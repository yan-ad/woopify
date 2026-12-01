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
it('preserves heading depth and field values in the nested order example', async () => {
  const { default: examples } = await import('../src/docs/reference-examples.json');
  const example = examples.entries
    .find((e) => e.name === 'Section')!
    .examples.find((e) => e.title === 'Nest sections to group related content')!;
  const { getByRole, getByLabelText, container } = render(PreviewTree, {
    node: example.nodes[0] as import('../src/docs/playground-model').PreviewNode,
  });
  expect(getByRole('heading', { name: 'Order details', level: 2 })).toBeInTheDocument();
  expect(getByRole('heading', { name: 'Customer', level: 3 })).toBeInTheDocument();
  expect(getByRole('heading', { name: 'Billing address', level: 4 })).toBeInTheDocument();
  expect(getByRole('heading', { name: 'Items', level: 3 })).toBeInTheDocument();
  expect(getByLabelText('Name')).toHaveValue('Jane Smith');
  expect(getByLabelText('City')).toHaveValue('Toronto');
  expect(container.querySelectorAll('section.nested')).toHaveLength(3);
});
