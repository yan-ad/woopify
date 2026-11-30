import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import Harness from './ChipHarness.svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
afterEach(cleanup);
describe('ClickableChip', () => {
  it('does not reserve an icon slot in text-only previews', () => {
    const { container } = render(PreviewTree, {
      node: { name: 'ClickableChip', props: { removable: true }, children: ['Summer collection'] },
    });
    expect(container.querySelector('.graphic')).toBeNull();
    expect(container.querySelector('.chip')).not.toHaveClass('has-graphic');
  });
  it('keeps the graphic inside the action and supports subdued colors', () => {
    const { getByRole } = render(Harness, { color: 'subdued' });
    const group = getByRole('group', { name: 'Summer collection' });
    expect(group).toHaveAttribute('data-color', 'subdued');
    expect(
      getByRole('button', { name: 'Summer collection' }).querySelector('.graphic svg'),
    ).not.toBeNull();
    expect(
      getByRole('button', { name: 'Remove Summer collection' }).querySelector('svg'),
    ).not.toBeNull();
  });
  it('treats strong as base and renders safe hrefs as links', () => {
    const { getByRole } = render(Harness, { color: 'strong', href: '/products' });
    expect(getByRole('group')).toHaveAttribute('data-color', 'base');
    expect(getByRole('link', { name: 'Summer collection' })).toHaveAttribute('href', '/products');
  });
  it('allows removal to be canceled without invoking the action', async () => {
    const onclick = vi.fn(),
      onafterhide = vi.fn();
    const { getByRole } = render(Harness, {
      onclick,
      onafterhide,
      onremove: (event) => event.preventDefault(),
    });
    await fireEvent.click(getByRole('button', { name: 'Remove Summer collection' }));
    expect(getByRole('group')).toBeInTheDocument();
    expect(onclick).not.toHaveBeenCalled();
    expect(onafterhide).not.toHaveBeenCalled();
  });
  it('reports afterhide only after the DOM is removed', async () => {
    const onafterhide = vi.fn(() => expect(document.getElementById('test-chip')).toBeNull());
    const { getByRole, queryByRole } = render(Harness, { onafterhide });
    await fireEvent.click(getByRole('button', { name: 'Remove Summer collection' }));
    await waitFor(() => expect(onafterhide).toHaveBeenCalledOnce());
    expect(queryByRole('group')).toBeNull();
  });
  it('renders no actionable label or link when disabled', () => {
    const { getByRole, queryByRole } = render(Harness, { disabled: true, href: '/products' });
    expect(getByRole('group')).toHaveAttribute('aria-disabled', 'true');
    expect(queryByRole('link')).toBeNull();
    expect(queryByRole('button', { name: 'Summer collection' })).toBeNull();
    expect(getByRole('button', { name: 'Remove Summer collection' })).toBeDisabled();
  });
});
