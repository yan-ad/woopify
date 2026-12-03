import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import PinInput from '../src/lib/components/forms/PinInput.svelte';
afterEach(cleanup);
it('uses one labeled native input for OTP autofill and preserves leading zeros', async () => {
  const oncomplete = vi.fn();
  const { getByLabelText, container } = render(PinInput, { label: 'Code', oncomplete });
  const input = getByLabelText('Code');
  expect(container.querySelectorAll('input')).toHaveLength(1);
  expect(input).toHaveAttribute('autocomplete', 'one-time-code');
  expect(input).toHaveAttribute('inputmode', 'numeric');
  await fireEvent.input(input, { target: { value: '012345' } });
  expect(input).toHaveValue('012345');
  expect(oncomplete).toHaveBeenCalledWith('012345');
  expect(container.querySelectorAll('[data-pin-slot]')).toHaveLength(6);
});
it('pastes formatted codes and supports replacement selection', async () => {
  const { getByRole } = render(PinInput);
  const input = getByRole('textbox') as HTMLInputElement;
  await fireEvent.paste(input, { clipboardData: { getData: () => '012-345' } });
  expect(input).toHaveValue('012345');
  input.setSelectionRange(2, 4);
  await fireEvent.paste(input, { clipboardData: { getData: () => '99' } });
  expect(input).toHaveValue('019945');
});
it('masks PINs and supports alphanumeric codes without exposing the value in visual slots', async () => {
  const { getByLabelText, container } = render(PinInput, {
    mode: 'pin',
    label: 'PIN',
    length: 4,
    groupSize: 0,
    characterSet: 'alphanumeric',
  });
  const input = getByLabelText('PIN');
  expect(input).toHaveAttribute('type', 'password');
  expect(input).toHaveAttribute('autocomplete', 'off');
  await fireEvent.input(input, { target: { value: 'A01z' } });
  expect(
    [...container.querySelectorAll('[data-pin-slot]')]
      .map((slot) => slot.textContent?.trim())
      .join(''),
  ).toBe('');
  expect(container.querySelectorAll('.slot-placeholder.masked-filled')).toHaveLength(4);
  expect(input).toHaveValue('A01z');
  expect(container.querySelector('.separator')).toBeNull();
});
it('submits one form value, enforces full length and resets to its initial value', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const { getByRole, unmount } = render(PinInput, {
    target: form,
    props: { name: 'code', defaultValue: '01', required: true },
  });
  const input = getByRole('textbox') as HTMLInputElement;
  expect(input.checkValidity()).toBe(false);
  await fireEvent.input(input, { target: { value: '001234' } });
  expect(input.checkValidity()).toBe(true);
  expect(new FormData(form).get('code')).toBe('001234');
  form.reset();
  await waitFor(() => expect(input).toHaveValue('01'));
  await unmount();
  form.remove();
});
it('connects error details and respects disabled/read-only states', async () => {
  const { getByLabelText, rerender } = render(PinInput, {
    label: 'Code',
    error: 'Invalid code',
    disabled: true,
  });
  const input = getByLabelText('Code');
  expect(input).toBeDisabled();
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Invalid code');
  await rerender({ disabled: false, readOnly: true });
  expect(input).toHaveAttribute('readonly');
});
it('defaults to joined slots and supports base spacing without changing the code', async () => {
  const { container, rerender, getByRole } = render(PinInput, { value: '012345' });
  expect(container.querySelector('.slots')).toHaveAttribute('data-gap', 'none');
  await rerender({ gap: 'base' });
  expect(container.querySelector('.slots')).toHaveAttribute('data-gap', 'base');
  expect(container.querySelectorAll('[data-pin-slot]')).toHaveLength(6);
  expect(container.querySelectorAll('.separator')).toHaveLength(1);
  expect(getByRole('textbox')).toHaveValue('012345');
});
it('shows outlined placeholders in empty slots and hides only filled slots', async () => {
  const { container, getByRole } = render(PinInput);
  expect(container.querySelectorAll('.slot-placeholder:not(.filled)')).toHaveLength(6);
  await fireEvent.input(getByRole('textbox'), { target: { value: '01' } });
  expect(container.querySelectorAll('.slot-placeholder.filled')).toHaveLength(2);
  expect(container.querySelectorAll('.slot-placeholder:not(.filled)')).toHaveLength(4);
  await fireEvent.input(getByRole('textbox'), { target: { value: '' } });
  expect(container.querySelectorAll('.slot-placeholder:not(.filled)')).toHaveLength(6);
});
it('hides the active empty placeholder while the caret is shown', async () => {
  const { container, getByRole } = render(PinInput);
  const input = getByRole('textbox');
  await fireEvent.focus(input);
  expect(
    container.querySelector('.caret')?.parentElement?.querySelector('.slot-placeholder'),
  ).toHaveClass('editing');
  await fireEvent.input(input, { target: { value: '1' } });
  const active = container.querySelector('.caret')!.parentElement!;
  expect(active.querySelector('.slot-placeholder')).toHaveClass('editing');
  expect(active.querySelector('.slot-placeholder')).not.toHaveClass('filled');
  expect(container.querySelectorAll('.slot-placeholder.editing')).toHaveLength(1);
  await fireEvent.blur(input);
  expect(container.querySelector('.slot-placeholder.editing')).toBeNull();
});
it('briefly reveals only the last directly typed PIN character and conceals on blur or paste', async () => {
  vi.useFakeTimers();
  try {
    const { getByLabelText, container } = render(PinInput, { mode: 'pin', label: 'PIN' });
    const input = getByLabelText('PIN') as HTMLInputElement;
    await fireEvent.focus(input);
    input.value = '1';
    input.setSelectionRange(1, 1);
    await fireEvent(
      input,
      new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '1' }),
    );
    expect(container.querySelector('[data-pin-slot]')).toHaveTextContent('1');
    await vi.advanceTimersByTimeAsync(1000);
    expect(container.querySelector('[data-pin-slot]')).not.toHaveTextContent('1');
    expect(container.querySelector('.masked-filled')).not.toBeNull();
    input.value = '12';
    input.setSelectionRange(2, 2);
    await fireEvent(
      input,
      new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '2' }),
    );
    expect(container.querySelectorAll('[data-pin-slot]')[1]).toHaveTextContent('2');
    await fireEvent.blur(input);
    expect(container.querySelector('.slots')).not.toHaveTextContent('2');
    await fireEvent.focus(input);
    input.setSelectionRange(0, 2);
    await fireEvent.paste(input, { clipboardData: { getData: () => '3456' } });
    expect(container.querySelector('.slots')).not.toHaveTextContent('3456');
    expect(container.querySelectorAll('.masked-filled')).toHaveLength(4);
  } finally {
    vi.useRealTimers();
  }
});
