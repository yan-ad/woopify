import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import DateField from '../src/lib/components/forms/DateField.svelte';
beforeEach(() =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  ),
);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('shows ISO text and automatically opens the calendar on focus', async () => {
  const { getByLabelText, getByRole } = render(DateField, { label: 'Date', value: '2026-09-15' });
  const input = getByLabelText('Date');
  await fireEvent.focus(input);
  expect(input).toHaveValue('2026-09-15');
  expect(getByRole('button', { name: 'Choose date', hidden: true })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await fireEvent.input(input, { target: { value: '2026-10-' } });
  expect(input).toHaveValue('2026-10-');
  await fireEvent.input(input, { target: { value: '2026-10-12' } });
  expect(input).toHaveValue('2026-10-12');
  await fireEvent.blur(input);
  expect(input).toHaveValue('October 12, 2026');
});
it('does not automatically open a read-only field', async () => {
  const { getByLabelText, getByRole } = render(DateField, {
    label: 'Date',
    value: '2026-09-15',
    readOnly: true,
  });
  await fireEvent.focus(getByLabelText('Date'));
  expect(getByRole('button', { name: 'Choose date', hidden: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});
it('uses editable text and formats an ISO value without native date inputs', async () => {
  const { container, getByLabelText } = render(DateField, {
    label: 'Delivery date',
    value: '2026-09-15',
    name: 'delivery',
  });
  const input = getByLabelText('Delivery date');
  expect(input).toHaveAttribute('type', 'text');
  expect(input).toHaveValue('September 15, 2026');
  expect(container.querySelector('input[type="date"]')).toBeNull();
  await fireEvent.input(input, { target: { value: 'October 12, 2026' } });
  expect(container.querySelector('input[type="hidden"][name="delivery"]')).toHaveValue(
    '2026-10-12',
  );
});
it('validates typed dates and restrictions without accepting rollover dates', async () => {
  const { getByLabelText } = render(DateField, { label: 'Date', disallow: '2026-09-16' });
  const input = getByLabelText('Date') as HTMLInputElement;
  await fireEvent.input(input, { target: { value: '2026-02-30' } });
  expect(input.validity.customError).toBe(true);
  await fireEvent.input(input, { target: { value: '2026-09-16' } });
  expect(input.validity.customError).toBe(true);
  await fireEvent.input(input, { target: { value: '2026-09-17' } });
  expect(input.validity.customError).toBe(false);
});
it('selects a date from the custom calendar and closes it', async () => {
  const onchange = vi.fn();
  const { getByRole, getByLabelText } = render(DateField, {
    label: 'Date',
    value: '2026-09-15',
    onchange,
  });
  await fireEvent.click(getByRole('button', { name: 'Choose date', hidden: true }));
  await fireEvent.click(getByRole('button', { name: /September 17, 2026/, hidden: true }));
  await waitFor(() => expect(getByLabelText('Date')).toHaveValue('2026-09-17'));
  expect(getByRole('button', { name: 'Choose date', hidden: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  expect(onchange).toHaveBeenCalledOnce();
});
it('keeps read-only dates human-readable on focus and change', async () => {
  const { getByLabelText, rerender } = render(DateField, {
    label: 'Creation date',
    value: '2024-01-01',
    readOnly: true,
  });
  const input = getByLabelText('Creation date');
  await fireEvent.focus(input);
  expect(input).toHaveValue('January 1, 2024');
  await rerender({ value: '2024-02-15' });
  expect(input).toHaveValue('February 15, 2024');
});
it('opens after the pointer gesture rather than during pointer focus', async () => {
  const { getByLabelText, getByRole } = render(DateField, { label: 'Date' });
  const input = getByLabelText('Date');
  const trigger = getByRole('button', { name: 'Choose date', hidden: true });
  await fireEvent.pointerDown(input);
  await fireEvent.focus(input);
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await fireEvent.pointerUp(input);
  await fireEvent.click(input);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
});
it('defaults to the ISO date placeholder and allows a custom placeholder', async () => {
  const { getByLabelText, rerender } = render(DateField, { label: 'Date' });
  expect(getByLabelText('Date')).toHaveAttribute('placeholder', 'YYYY-MM-DD');
  await rerender({ placeholder: 'Choose a date' });
  expect(getByLabelText('Date')).toHaveAttribute('placeholder', 'Choose a date');
});
it('keeps the calendar popup compact instead of stretching to the field width', async () => {
  const { getByLabelText, container } = render(DateField, {
    label: 'Delivery date',
    value: '2026-09-15',
  });
  await fireEvent.focus(getByLabelText('Delivery date'));
  const panel = container.querySelector('[popover]')!;
  expect(panel).toHaveAttribute('style', expect.stringContaining('inline-size: 248px'));
  expect(panel.querySelector('.calendar-panel .calendar')).not.toBeNull();
});
