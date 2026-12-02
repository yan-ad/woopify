import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Harness from './fixtures/TableInteractionHarness.svelte';
import Table from '../src/lib/components/layout/Table.svelte';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('delegates only ordinary background clicks and suppresses loading rows', async () => {
  const activate = vi.fn();
  const { getByText, getByRole, rerender, container } = render(Harness, { activate });
  await fireEvent.click(getByText('Order details'));
  expect(activate).toHaveBeenCalledTimes(1);
  await fireEvent.click(getByText('Order details'), { ctrlKey: true });
  await fireEvent.click(getByRole('checkbox'));
  expect(activate).toHaveBeenCalledTimes(1);
  vi.spyOn(window, 'getSelection').mockReturnValue({
    toString: () => 'Selected text',
  } as Selection);
  await fireEvent.click(getByText('Order details'));
  expect(activate).toHaveBeenCalledTimes(1);
  await rerender({ loading: true });
  expect(container.querySelector('tr')).toHaveAttribute('data-clickable', 'false');
  await fireEvent.click(getByText('Order details'));
  expect(activate).toHaveBeenCalledTimes(1);
});
it('shows the page range and shares J/K shortcut guards', async () => {
  const next = vi.fn(),
    previous = vi.fn();
  const { container, getByRole, rerender } = render(Table, {
    paginate: true,
    start: 1,
    end: 10,
    hasNextPage: true,
    hasPreviousPage: true,
    onnextpage: next,
    onpreviouspage: previous,
  });
  expect(getByRole('status', { name: '1–10' })).toBeInTheDocument();
  await fireEvent.keyDown(document.body, { key: 'k' });
  await fireEvent.keyDown(document.body, { key: 'j' });
  expect(next).toHaveBeenCalledOnce();
  expect(previous).toHaveBeenCalledOnce();
  const input = document.createElement('input');
  container.append(input);
  await fireEvent.keyDown(input, { key: 'k' });
  await rerender({ loading: true });
  await fireEvent.keyDown(document.body, { key: 'k' });
  expect(next).toHaveBeenCalledOnce();
  expect(getByRole('button', { name: 'Next' })).toBeDisabled();
});
