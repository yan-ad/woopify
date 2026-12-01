import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Combobox from '../src/lib/components/forms/Combobox.svelte';
afterEach(cleanup);
const options = [
  { value: 'standard', label: 'Standard' },
  { value: 'disabled', label: 'Disabled', disabled: true },
  { value: 'express', label: 'Express' },
];
it('filters, selects with keyboard and submits the selected value rather than query', async () => {
  const onchange = vi.fn();
  const { getByRole, container } = render(Combobox, {
    label: 'Service',
    options,
    value: 'standard',
    name: 'service',
    onchange,
  });
  const input = getByRole('combobox');
  expect(input).toHaveValue('Standard');
  await fireEvent.input(input, { target: { value: 'Exp' } });
  expect(getByRole('option', { name: 'Express', hidden: true })).toBeInTheDocument();
  expect(container.querySelector('input[type=hidden]')).toHaveValue('standard');
  await fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(input).toHaveAttribute('aria-activedescendant');
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(input).toHaveValue('Express');
  expect(container.querySelector('input[type=hidden]')).toHaveValue('express');
  expect(onchange).toHaveBeenCalledOnce();
});
it('skips disabled options and restores the label on Escape', async () => {
  const { getByRole, container } = render(Combobox, {
    label: 'Service',
    options,
    value: 'standard',
  });
  const input = getByRole('combobox');
  await fireEvent.keyDown(input, { key: 'ArrowUp' });
  expect(input).toHaveAttribute(
    'aria-activedescendant',
    container.querySelectorAll('[role=option]')[2].id,
  );
  await fireEvent.input(input, { target: { value: 'no match' } });
  expect(container.querySelector('.empty')).toHaveTextContent('No options found');
  await fireEvent.keyDown(input, { key: 'Escape' });
  expect(input).toHaveValue('Standard');
  expect(input).toHaveAttribute('aria-expanded', 'false');
});
it.each(['disabled', 'readOnly'] as const)('does not open when %s', async (state) => {
  const { getByRole } = render(Combobox, {
    label: 'Service',
    options,
    value: 'standard',
    [state]: true,
    error: 'Check selection',
  });
  const input = getByRole('combobox');
  await fireEvent.click(input);
  await fireEvent.keyDown(input, { key: 'ArrowDown' });
  expect(input).toHaveAttribute('aria-expanded', 'false');
  expect(input).toHaveValue('Standard');
  expect(input).toHaveAttribute('aria-invalid', 'true');
});
it('loads remote options, aborts stale queries and retains the committed label', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  const calls: {
    query: string;
    signal: AbortSignal;
    resolve: (options: { value: string; label: string }[]) => void;
  }[] = [];
  const loadOptions = vi.fn(
    (query: string, { signal }: { signal: AbortSignal }) =>
      new Promise<{ value: string; label: string }[]>((resolve) =>
        calls.push({ query, signal, resolve }),
      ),
  );
  const { getByRole, container } = render(Combobox, { label: 'Users', loadOptions, debounce: 0 });
  const input = getByRole('combobox');
  await fireEvent.input(input, { target: { value: 'alice' } });
  await waitFor(() => expect(calls).toHaveLength(1));
  expect(input).toHaveAttribute('aria-busy', 'true');
  await fireEvent.input(input, { target: { value: 'bob' } });
  await waitFor(() => expect(calls).toHaveLength(2));
  expect(calls[0].signal.aborted).toBe(true);
  calls[1].resolve([{ value: '2', label: 'Bob' }]);
  await waitFor(() => expect(container.querySelector('[role=option]')).toHaveTextContent('Bob'));
  calls[0].resolve([{ value: '1', label: 'Alice' }]);
  await fireEvent.keyDown(input, { key: 'ArrowDown' });
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(input).toHaveValue('Bob');
  expect(calls[1].signal.aborted).toBe(true);
});
it('displays fetch errors and retries on the next query', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  const loadOptions = vi
    .fn()
    .mockRejectedValueOnce(new Error('Network unavailable'))
    .mockResolvedValue([{ value: '1', label: 'Alice' }]);
  const { getByRole, container } = render(Combobox, { label: 'Users', loadOptions, debounce: 0 });
  await fireEvent.click(getByRole('combobox'));
  await waitFor(() =>
    expect(container.querySelector('[role=alert]')).toHaveTextContent('Network unavailable'),
  );
  await fireEvent.input(getByRole('combobox'), { target: { value: 'Alice' } });
  await waitFor(() => expect(container.querySelector('[role=option]')).toHaveTextContent('Alice'));
});
it('supports translated loading, fetch errors, popup and required validation text', async () => {
  const { waitFor } = await import('@testing-library/svelte');
  let reject!: (error: unknown) => void;
  const loadOptions = () =>
    new Promise<never>((_, rejectRequest) => {
      reject = rejectRequest;
    });
  const { getByRole, container, rerender } = render(Combobox, {
    label: 'Pengguna',
    required: true,
    requiredMessage: 'Pilih pengguna.',
    placeholder: 'Cari pengguna',
    emptyMessage: 'Tidak ditemukan',
    loadingMessage: 'Memuat…',
    optionsAccessibilityLabel: 'Pilihan pengguna',
    loadErrorMessage: () => 'Gagal memuat',
    loadOptions,
    debounce: 0,
  });
  const input = getByRole('combobox') as HTMLInputElement;
  expect(input.validationMessage).toBe('Pilih pengguna.');
  expect(input).toHaveAttribute('placeholder', 'Cari pengguna');
  await fireEvent.click(input);
  await waitFor(() => expect(reject).toBeTypeOf('function'));
  expect(container.querySelector('[role=status]')).toHaveTextContent('Memuat…');
  expect(container.querySelector('[role=listbox]')).toHaveAttribute(
    'aria-label',
    'Pilihan pengguna',
  );
  reject(new Error('Untranslated server error'));
  await waitFor(() =>
    expect(container.querySelector('[role=alert]')).toHaveTextContent('Gagal memuat'),
  );
  await rerender({ loadOptions: async () => [], loadErrorMessage: 'Tidak tersedia' });
  await waitFor(() =>
    expect(container.querySelector('[role=status]')).toHaveTextContent('Tidak ditemukan'),
  );
});
