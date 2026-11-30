import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import PasswordField from '../src/lib/components/forms/PasswordField.svelte';
import { icons } from '../src/lib/components/content/icon-data';
afterEach(cleanup);

it('shows and hides the same password without emitting edits', async () => {
  const oninput = vi.fn(),
    onchange = vi.fn();
  const { getByLabelText, getByRole } = render(PasswordField, {
    label: 'Password',
    value: 'sample-secret',
    oninput,
    onchange,
  });
  const input = getByLabelText('Password');
  expect(input).toHaveAttribute('type', 'password');
  const show = getByRole('button', { name: 'Show password' });
  expect(show).toHaveAttribute('type', 'button');
  expect(show).toHaveAttribute('aria-controls', input.id);
  const polarisPath = (name: 'view' | 'hide') =>
    new DOMParser()
      .parseFromString(icons[name], 'image/svg+xml')
      .querySelector('path')
      ?.getAttribute('d');
  expect(show.querySelector('svg path')).toHaveAttribute('d', polarisPath('view'));
  await fireEvent.click(show);
  expect(input).toHaveAttribute('type', 'text');
  expect(input).toHaveValue('sample-secret');
  expect(getByRole('button', { name: 'Hide password' }).querySelector('svg path')).toHaveAttribute(
    'd',
    polarisPath('hide'),
  );
  await fireEvent.click(getByRole('button', { name: 'Hide password' }));
  expect(input).toHaveAttribute('type', 'password');
  expect(oninput).not.toHaveBeenCalled();
  expect(onchange).not.toHaveBeenCalled();
});
it('disables the reveal button with the field', () => {
  const { getByRole } = render(PasswordField, { disabled: true });
  expect(getByRole('button', { name: 'Show password' })).toBeDisabled();
});
it('hides the password again on form reset', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const { getByRole, getByLabelText } = render(PasswordField, {
    target: form,
    props: { label: 'Password', value: 'initial' },
  });
  await fireEvent.click(getByRole('button', { name: 'Show password' }));
  form.reset();
  await waitFor(() => expect(getByLabelText('Password')).toHaveAttribute('type', 'password'));
  form.remove();
});
