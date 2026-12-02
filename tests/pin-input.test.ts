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
  ).toBe('••••');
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
