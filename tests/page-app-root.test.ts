import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Harness from './fixtures/PageAppRootHarness.svelte';
afterEach(cleanup);
it('registers Page heading and action snippets in the nearest AppRoot header', async () => {
  const { container, getByRole, rerender } = render(Harness);
  const header = container.querySelector('.app-header')!;
  expect(header).toHaveTextContent('Account');
  expect(header).not.toHaveTextContent('Nested example');
  for (const label of ['Refresh', 'Save account']) {
    expect(header.contains(getByRole('button', { name: label }))).toBe(true);
  }
  expect(header.contains(getByRole('link', { name: 'Settings' }))).toBe(true);
  expect(container.querySelectorAll('.page > header')).toHaveLength(1);
  await rerender({ heading: 'Updated account' });
  expect(header).toHaveTextContent('Updated account');
  await rerender({ show: false });
  expect(header).toHaveTextContent('Fallback');
  expect(header).not.toHaveTextContent('Save account');
});
