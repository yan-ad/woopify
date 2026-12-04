import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import Combobox from '../src/lib/headless/Combobox.svelte';
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Charlie' },
];
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 20,
    y: 20,
    top: 20,
    left: 20,
    right: 220,
    bottom: 56,
    width: 200,
    height: 36,
    toJSON() {},
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('opens a portalled searchable list, skips disabled items, and restores focus after selection', async () => {
  const onChoose = vi.fn();
  const { container } = render(Combobox, { options, label: 'Courier', onChoose });
  const trigger = screen.getByRole('button', { name: 'Courier' });
  await fireEvent.click(trigger);
  const input = screen.getByRole('combobox');
  await waitFor(() => expect(input).toHaveFocus());
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  expect(input).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Alpha' }).id,
  );
  await fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(input).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option', { name: 'Charlie' }).id,
  );
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(onChoose).toHaveBeenCalledWith('c', false);
  expect(screen.queryByRole('combobox')).toBeNull();
  await waitFor(() => expect(trigger).toHaveFocus());
});
it('reports same-value activation once and does not select disabled options', async () => {
  const onChoose = vi.fn();
  render(Combobox, { options, value: 'a', onChoose });
  await fireEvent.click(screen.getByRole('button'));
  await fireEvent.click(screen.getByRole('option', { name: 'Beta' }));
  expect(onChoose).not.toHaveBeenCalled();
  await fireEvent.click(screen.getByRole('option', { name: 'Alpha' }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith('a', true);
});
it('supports local filtering, remote results, IME and escape', async () => {
  const onSearch = vi.fn();
  const { rerender } = render(Combobox, { options, onSearch });
  const trigger = screen.getByRole('button');
  await fireEvent.click(trigger);
  const input = screen.getByRole('combobox');
  await fireEvent.input(input, { target: { value: 'char' } });
  expect(onSearch).toHaveBeenCalledWith('char');
  expect(screen.getAllByRole('option')).toHaveLength(1);
  await rerender({ filter: false });
  expect(screen.getAllByRole('option')).toHaveLength(3);
  await fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  expect(screen.getByRole('combobox')).toBeInTheDocument();
  await fireEvent.keyDown(input, { key: 'Escape' });
  expect(onSearch).toHaveBeenLastCalledWith('');
  await waitFor(() => expect(trigger).toHaveFocus());
});
it('closes on outside interaction/disabled and removes its portal on teardown', async () => {
  const { rerender, unmount } = render(Combobox, { options });
  await fireEvent.click(screen.getByRole('button'));
  await fireEvent.pointerDown(document.body);
  expect(screen.queryByRole('dialog')).toBeNull();
  await fireEvent.click(screen.getByRole('button'));
  await rerender({ disabled: true });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('button')).toBeDisabled();
  await rerender({ disabled: false });
  await fireEvent.click(screen.getByRole('button'));
  await unmount();
  expect(screen.queryByRole('dialog')).toBeNull();
});
it('updates async options without leaving a stale active descendant', async () => {
  const { rerender } = render(Combobox, { options });
  await fireEvent.click(screen.getByRole('button'));
  await rerender({ options: [{ value: 'z', label: 'Remote result' }], loading: false });
  expect(screen.getByRole('combobox')).toHaveAttribute(
    'aria-activedescendant',
    screen.getByRole('option').id,
  );
  await rerender({ options: [] });
  expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-activedescendant');
  expect(screen.getByText('No results found')).toBeInTheDocument();
});
it('submits the selected value and restores its initial value on native form reset', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const { unmount } = render(Combobox, {
    target: form,
    props: { options, value: 'a', name: 'courier' },
  });
  await fireEvent.click(screen.getByRole('button'));
  await fireEvent.click(screen.getByRole('option', { name: 'Charlie' }));
  expect(new FormData(form).get('courier')).toBe('c');
  form.reset();
  await waitFor(() => expect(new FormData(form).get('courier')).toBe('a'));
  await unmount();
  form.remove();
});
it('returns focus to the trigger for tab handoff and ignores composition activation', async () => {
  render(Combobox, { options });
  const trigger = screen.getByRole('button');
  await fireEvent.click(trigger);
  await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
  await fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Tab' });
  expect(screen.queryByRole('combobox')).toBeNull();
  expect(trigger).toHaveFocus();
});
