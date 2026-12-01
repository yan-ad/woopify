import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import Harness from './fixtures/DeclarativeSaveBarHarness.svelte';
afterEach(cleanup);
it('supports initial visibility, parent closing, custom actions and two-way state updates', async () => {
  const { getByRole, getByTestId } = render(Harness, { initialOpen: true });
  await waitFor(() =>
    expect(
      getByRole('region', { name: 'Custom changes', hidden: true }).closest('.positioner'),
    ).not.toHaveAttribute('hidden'),
  );
  await fireEvent.click(getByRole('button', { name: 'Close declarative' }));
  expect(getByTestId('open')).toHaveTextContent('false');
  await fireEvent.click(getByRole('button', { name: 'Open declarative' }));
  expect(getByTestId('open')).toHaveTextContent('true');
  await fireEvent.click(getByRole('button', { name: 'Reset changes', hidden: true }));
  expect(getByTestId('open')).toHaveTextContent('false');
});
it('runs custom save actions and keeps the bar open while awaiting completion', async () => {
  let resolve!: () => void;
  const { getByRole, getByTestId } = render(Harness, {
    initialOpen: true,
    onSave: () =>
      new Promise<void>((r) => {
        resolve = r;
      }),
  });
  await fireEvent.click(getByRole('button', { name: 'Publish changes', hidden: true }));
  expect(getByRole('button', { name: 'Publish changes', hidden: true })).toBeDisabled();
  expect(getByTestId('open')).toHaveTextContent('true');
  resolve();
  await waitFor(() => expect(getByTestId('open')).toHaveTextContent('false'));
});
