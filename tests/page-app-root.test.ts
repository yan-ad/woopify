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
  expect(container.querySelector('.page.in-app .page.in-app')).not.toBeNull();
  expect(container.querySelectorAll('.page-heading h1:not(.visually-hidden)')).toHaveLength(0);
  expect(container.querySelectorAll('.page > header')).toHaveLength(0);
  await rerender({ heading: 'Updated account' });
  expect(header).toHaveTextContent('Updated account');
  await rerender({ show: false });
  expect(header).toHaveTextContent('Fallback');
  expect(header).not.toHaveTextContent('Save account');
});

it('keeps standalone Page heading and actions when no AppRoot is present', async () => {
  const { default: Page } = await import('../src/lib/components/layout/Page.svelte');
  const { container, getByRole } = render(Page, { heading: 'Standalone page' });
  expect(getByRole('heading', { name: 'Standalone page' })).toBeInTheDocument();
  expect(container.querySelector('.page > header')).not.toBeNull();
  expect(container.querySelector('.page')).not.toHaveClass('in-app');
});

it('retains AppRoot header ownership while honoring Page size variants', async () => {
  const { container, rerender } = render(Harness, { inlineSize: 'small' });
  expect(container.querySelector('.app-content > .page')).toHaveClass('in-app');
  expect(container.querySelector('.app-content > .page')).toHaveAttribute('data-size', 'small');
  expect(container.querySelector('.page > header')).toBeNull();
  for (const inlineSize of ['base', 'large'] as const) {
    await rerender({ inlineSize });
    expect(container.querySelector('.app-content > .page')).toHaveAttribute(
      'data-size',
      inlineSize,
    );
    expect(container.querySelector('.page > header')).toBeNull();
  }
});
