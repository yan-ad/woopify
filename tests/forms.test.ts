import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import FormsHarness from './FormsHarness.svelte';
import TextField from '../src/lib/components/forms/TextField.svelte';
import Select from '../src/lib/components/forms/Select.svelte';
import DateField from '../src/lib/components/forms/DateField.svelte';
import MoneyField from '../src/lib/components/forms/MoneyField.svelte';
import Checkbox from '../src/lib/components/forms/Checkbox.svelte';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('owned forms', () => {
  it('connects field labels, renders icons, and updates bound text on input', async () => {
    const { getByLabelText, getByTestId } = render(FormsHarness);
    const input = getByLabelText('Product title') as HTMLInputElement;
    expect(input.value).toBe('Original');
    expect(input.parentElement?.querySelector('svg')).not.toBeNull();
    await fireEvent.input(input, { target: { value: 'New title' } });
    expect(getByTestId('text-value').textContent).toBe('New title');
  });

  it('links details and errors to the input and forwards events', async () => {
    const oninput = vi.fn();
    const { getByLabelText, getByText } = render(TextField, {
      label: 'SKU',
      details: 'Use a unique code',
      error: 'Already used',
      oninput,
    });
    const input = getByLabelText('SKU');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toEqual([
      getByText('Use a unique code').id,
      getByText('Already used').id,
    ]);
    await fireEvent.input(input, { target: { value: 'SKU-42' } });
    expect(oninput).toHaveBeenCalledOnce();
  });

  it('updates checkbox and switch bindings and resets their initial values', async () => {
    const { getByLabelText, getByRole, getByTestId } = render(FormsHarness);
    const checkbox = getByLabelText('Publish product') as HTMLInputElement;
    const toggle = getByRole('switch', { name: 'Enable notifications' }) as HTMLInputElement;
    await fireEvent.click(checkbox);
    await fireEvent.click(toggle);
    expect(checkbox.checked).toBe(true);
    expect(toggle.checked).toBe(false);
    expect(getByTestId('checked-value').textContent).toBe('true');
    expect(getByTestId('switch-value').textContent).toBe('false');
    await fireEvent.click(getByRole('button', { name: 'Reset' }));
    await tick();
    expect(checkbox.checked).toBe(false);
    expect(toggle.checked).toBe(true);
  });

  it('keeps a read-only checkbox unchanged', async () => {
    const onchange = vi.fn();
    const { getByLabelText } = render(Checkbox, { label: 'Locked', readOnly: true, onchange });
    const input = getByLabelText('Locked') as HTMLInputElement;
    await fireEvent.click(input);
    expect(input.checked).toBe(false);
    expect(onchange).not.toHaveBeenCalled();
  });

  it('renders the select icon, updates a choice, and resets the bound value', async () => {
    const { getByLabelText, getByRole, getByTestId } = render(FormsHarness);
    const select = getByLabelText('Category') as HTMLSelectElement;
    expect(select.parentElement?.querySelector('svg')).not.toBeNull();
    await fireEvent.change(select, { target: { value: 'second' } });
    expect(select.value).toBe('second');
    expect(getByTestId('choice-value').textContent).toBe('second');
    await fireEvent.click(getByRole('button', { name: 'Reset' }));
    await tick();
    expect(select.value).toBe('first');
    await waitFor(() => expect(getByTestId('choice-value').textContent).toBe('first'));
  });

  it('uses a select accessibility label and describes its errors', () => {
    const { getByRole, getByText } = render(Select, {
      accessibilityLabel: 'Warehouse',
      details: 'Choose one',
      error: 'Required',
      options: [{ value: 'a', label: 'A' }],
    });
    const select = getByRole('combobox', { name: 'Warehouse' });
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(select.getAttribute('aria-describedby')?.split(' ')).toEqual([
      getByText('Choose one').id,
      getByText('Required').id,
    ]);
  });

  it('selects a calendar date, disables disallowed dates, and resets', async () => {
    const { getByRole, getByTestId, container } = render(FormsHarness);
    const day = getByRole('button', { name: /November 16, 2026/ }) as HTMLButtonElement;
    expect((getByRole('button', { name: /November 15, 2026/ }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await fireEvent.click(day);
    expect(day.getAttribute('aria-pressed')).toBe('true');
    expect(getByTestId('date-value').textContent).toBe('2026-11-16');
    expect((container.querySelector('input[name="launch"]') as HTMLInputElement).value).toBe(
      '2026-11-16',
    );
    await fireEvent.click(getByRole('button', { name: 'Reset' }));
    await tick();
    expect(day.getAttribute('aria-pressed')).toBe('false');
    await waitFor(() => expect(getByTestId('date-value').textContent).toBe(''));
  });

  it('validates native date field restrictions on input', async () => {
    const { getByLabelText } = render(DateField, { label: 'Delivery', allowDays: 'monday' });
    const input = getByLabelText('Delivery') as HTMLInputElement;
    await fireEvent.input(input, { target: { value: '2026-11-15' } });
    expect(input.validity.customError).toBe(true);
    await fireEvent.input(input, { target: { value: '2026-11-16' } });
    expect(input.validity.customError).toBe(false);
  });

  it('rejects unacceptable dropped files, accepts images, and clears upload and rejection on reset', async () => {
    // jsdom has no DataTransfer. Stub only its file-list transport, not component behavior.
    class TestDataTransfer {
      files: File[] = [];
      items = {
        add: (file: File) => {
          this.files.push(file);
        },
      };
    }
    vi.stubGlobal('DataTransfer', TestDataTransfer);
    const { getByLabelText, getByRole, getByText, getByTestId, queryByText } = render(FormsHarness);
    const input = getByLabelText('Product images') as HTMLInputElement;
    Object.defineProperty(input, 'files', { configurable: true, writable: true, value: [] });
    const zone = getByRole('group', { name: 'File upload' });
    const bad = new File(['text'], 'notes.txt', { type: 'text/plain' });
    await fireEvent.drop(zone, { dataTransfer: { files: [bad] } });
    expect(getByTestId('rejected-value').textContent).toBe('notes.txt');
    const error = getByText('1 file(s) were not accepted.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
    expect(getByTestId('file-count').textContent).toBe('0');
    const good = new File(['image'], 'photo.png', { type: 'image/png' });
    await fireEvent.drop(zone, { dataTransfer: { files: [good] } });
    expect(getByTestId('upload-value').textContent).toBe('photo.png');
    expect(getByTestId('file-count').textContent).toBe('1');
    expect(queryByText('1 file(s) were not accepted.')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    await fireEvent.drop(zone, { dataTransfer: { files: [good, bad] } });
    expect(getByTestId('file-count').textContent).toBe('1');
    await fireEvent.click(getByRole('button', { name: 'Reset' }));
    await tick();
    await waitFor(() => expect(getByTestId('file-count').textContent).toBe('0'));
    expect(getByTestId('upload-value').textContent).toBe('');
    expect(queryByText('1 file(s) were not accepted.')).toBeNull();
    expect(input.value).toBe('');
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('localizes the currency marker and default precision without changing the numeric value API', async () => {
    const { getByLabelText, container, rerender } = render(MoneyField, {
      label: 'Price',
      value: '1234.50',
      currencyCode: 'EUR',
      locale: 'de-DE',
    });
    const input = getByLabelText('Price') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(input.value).toBe('1234.50');
    expect(input.step).toBe('0.01');
    expect(container.textContent).toContain('€');
    await rerender({ label: 'Price', currencyCode: 'JPY', locale: 'ja-JP' });
    expect(input.step).toBe('1');
    await rerender({
      label: 'Price',
      currencyCode: 'invalid',
      locale: 'invalid_locale',
      step: 'any',
    });
    expect(input.step).toBe('any');
    expect(container.textContent).toContain('invalid');
  });
});
