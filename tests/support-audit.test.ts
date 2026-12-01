import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import {
  playgroundNames,
  getDefinition,
  childrenFor,
  propsFor,
} from '../src/docs/playground-model';
import ReferencePlayground from '../src/docs/ReferencePlayground.svelte';
import Clickable from '../src/lib/components/actions/Clickable.svelte';
afterEach(cleanup);
it('supports every captured simulator property without forwarding editor keys to components', () => {
  for (const name of playgroundNames) {
    expect(
      getDefinition(name)
        .controls.filter((c) => !c.supported)
        .map((c) => c.property),
      name,
    ).toEqual([]);
  }
  expect(propsFor(getDefinition('Menu'), { 'trigger-label': 'Actions' })).not.toHaveProperty(
    'trigger-label',
  );
});
it.each(['OrderedList', 'UnorderedList'])(
  'edits %s items in preview and generated source',
  async (name) => {
    const { getByLabelText, container } = render(ReferencePlayground, { name });
    await fireEvent.input(getByLabelText('Item 1'), { target: { value: 'Edited item' } });
    expect(container.querySelector('.preview li')).toHaveTextContent('Edited item');
    expect(container.querySelector('pre')).toHaveTextContent('Edited item');
  },
);
it.each(['Menu', 'Modal', 'Popover', 'Tooltip'])(
  'edits the %s trigger and copied snippet',
  async (name) => {
    const { getByLabelText, getByRole, container } = render(ReferencePlayground, { name });
    await fireEvent.input(getByLabelText('Trigger label'), { target: { value: 'Custom trigger' } });
    expect(
      name === 'Menu'
        ? getByRole('button', { name: 'Product actions' })
        : getByRole('button', { name: /Custom trigger/ }),
    ).toHaveTextContent('Custom trigger');
    expect(container.querySelector('pre')).toHaveTextContent('Custom trigger');
  },
);
it('edits table-header controls as tree content', () => {
  const nodes = childrenFor(getDefinition('Table'), { 'table-header-1': 'Custom header' });
  expect(JSON.stringify(nodes)).toContain('Custom header');
});
it('applies Clickable layout props to its actual interactive element', () => {
  const { getByRole } = render(Clickable, {
    accessibilityLabel: 'Card',
    blockSize: '80px',
    maxInlineSize: '200px',
    minInlineSize: '100px',
    minBlockSize: '40px',
    maxBlockSize: '100px',
    overflow: 'hidden',
    display: 'auto',
  });
  const button = getByRole('button', { name: 'Card' });
  expect(button).toHaveStyle(
    'block-size: 80px; max-inline-size: 200px; min-inline-size: 100px; overflow: hidden',
  );
});
