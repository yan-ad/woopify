import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Select from '../src/lib/components/forms/Select.svelte';
afterEach(cleanup);
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Charlie' },
];
it('uses custom options, skips disabled values and selects with the keyboard', async () => {
  const onchange = vi.fn();
  const { getByRole, container } = render(Select, {
    label: 'Service',
    options,
    value: 'a',
    onchange,
  });
  const trigger = getByRole('combobox');
  await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  await fireEvent.keyDown(trigger, { key: 'Enter' });
  expect(trigger).toHaveTextContent('Charlie');
  expect(container.querySelector('select')).toHaveValue('c');
  expect(onchange).toHaveBeenCalledOnce();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
it('uses Woopify checkboxes at the left and keeps multiple choices open', async () => {
  const { getByRole, container } = render(Select, {
    label: 'Services',
    options,
    multiple: true,
    values: ['a'],
    name: 'services',
  });
  await fireEvent.click(getByRole('button', { name: 'Services' }));
  expect(getByRole('checkbox', { name: 'Alpha', hidden: true })).toBeChecked();
  expect(getByRole('checkbox', { name: 'Beta', hidden: true })).toBeDisabled();
  await fireEvent.click(getByRole('checkbox', { name: 'Charlie', hidden: true }));
  expect(container.querySelector('select')).toHaveValue(['a', 'c']);
  expect(getByRole('button', { name: 'Services' })).toHaveAttribute('aria-expanded', 'true');
  expect(container.querySelectorAll('.checkbox-option .box')).toHaveLength(3);
});
it.each(['disabled', 'readOnly'] as const)('never opens when %s', async (prop) => {
  const { getByRole } = render(Select, { label: 'Service', options, [prop]: true });
  await fireEvent.click(getByRole('combobox'));
  expect(getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
});
it('submits repeated values and restores the initial multiple selection on form reset', async () => {
  const { default: Harness } = await import('./fixtures/SelectMultipleHarness.svelte');
  const { getByRole } = render(Harness);
  await fireEvent.click(getByRole('button', { name: 'Services' }));
  await fireEvent.click(getByRole('checkbox', { name: 'Charlie', hidden: true }));
  const form = getByRole('form', { name: 'Services form' }) as HTMLFormElement;
  expect(new FormData(form).getAll('service')).toEqual(['a', 'c']);
  await fireEvent.click(getByRole('button', { name: 'Reset services' }));
  const { tick } = await import('svelte');
  await tick();
  await tick();
  expect(new FormData(form).getAll('service')).toEqual(['a']);
});
it('defaults to the first enabled option when no placeholder or value is supplied', () => {
  const { getByRole, container } = render(Select, {
    label: 'Filter orders by',
    icon: 'sort',
    options: [
      { value: 'date', label: 'Order date' },
      { value: 'total', label: 'Order total' },
    ],
  });
  expect(getByRole('combobox')).toHaveTextContent('Order date');
  expect(container.querySelector('select')).toHaveValue('date');
  expect(container.querySelector('.indicator svg')).not.toBeNull();
});
it('navigates multiple selections with arrows, skips disabled options, and toggles with Enter', async () => {
  const { getByRole, container } = render(Select, { label: 'Services', options, multiple: true });
  document.querySelectorAll('[popover]').forEach((panel) => panel.removeAttribute('popover'));
  const trigger = getByRole('button', { name: 'Services' });
  await fireEvent.keyDown(trigger, { key: 'ArrowDown' });
  const { waitFor } = await import('@testing-library/svelte');
  const alpha = getByRole('checkbox', { name: 'Alpha', hidden: true });
  const charlie = getByRole('checkbox', { name: 'Charlie', hidden: true });
  await waitFor(() => expect(alpha).toHaveFocus());
  await fireEvent.keyDown(alpha, { key: 'ArrowDown' });
  expect(charlie).toHaveFocus();
  await fireEvent.keyDown(charlie, { key: 'Enter' });
  expect(container.querySelector('select')).toHaveValue(['c']);
  await fireEvent.keyDown(charlie, { key: 'Escape' });
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
