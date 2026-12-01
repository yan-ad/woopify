import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { layout, layoutStyles, space } from '../src/lib/components/layout/layout';
import QueryContainer from '../src/lib/components/layout/QueryContainer.svelte';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('supports the full large spacing scale for padding and grid/stack gaps', () => {
  expect(space('large-100 large-500')).toBe('24px 64px');
  expect(layoutStyles({ rowGap: 'large-300', columnGap: 'large-400' })).toBe(
    'row-gap:40px;column-gap:48px',
  );
});
it('renders an explicit query container', () => {
  const { container } = render(QueryContainer);
  expect(container.firstElementChild).toHaveAttribute('data-query-container');
});
it('responds to the query container width rather than intrinsic content size', () => {
  let width = 600;
  let resized = () => {};
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  const container = document.createElement('div');
  container.dataset.queryContainer = '';
  container.getBoundingClientRect = () => ({ width }) as DOMRect;
  const node = document.createElement('div');
  container.append(node);
  const props = {
    direction: '@container (inline-size > 500px) inline, block',
    gap: '@container (inline-size > 500px) base, small-300',
    gridTemplateColumns: '@container (inline-size > 500px) repeat(2, 1fr), 1fr',
  };
  const action = layout(node, props)!;
  expect(node.style.flexDirection).toBe('row');
  expect(node.style.gap).toBe('16px');
  expect(node.style.gridTemplateColumns).toBe('repeat(2, 1fr)');
  width = 350;
  resized();
  expect(node.style.flexDirection).toBe('column');
  expect(node.style.gap).toBe('2px');
  expect(node.style.gridTemplateColumns).toBe('1fr');
  action.destroy?.();
});
it('uses a neutral border for the base shorthand rather than the text color', () => {
  expect(layoutStyles({ border: 'base' })).toContain('border:1px solid #e3e3e3');
});
