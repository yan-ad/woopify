import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Harness from './FieldFocusHarness.svelte';
import TextField from '../src/lib/components/forms/TextField.svelte';
import SearchField from '../src/lib/components/forms/SearchField.svelte';
import Select from '../src/lib/components/forms/Select.svelte';
afterEach(cleanup);

it('focuses the input from leading/trailing icons, affixes, and padding', async () => {
  const { container, getByLabelText, getByText } = render(Harness);
  const input = getByLabelText('Decorated input');
  const surface = input.closest('.control')!;
  const targets = [...surface.querySelectorAll('svg'), getByText('$'), getByText('USD'), surface];
  for (const target of targets) {
    (input as HTMLInputElement).blur();
    await fireEvent.click(target);
    expect(input).toHaveFocus();
  }
  const action = getByText('Field action');
  action.focus();
  await fireEvent.click(action);
  expect(action).toHaveFocus();
  expect(container.querySelector('.control')).not.toHaveAttribute('tabindex');
});
it('focuses search and select controls from decorative icons', async () => {
  const search = render(SearchField, { label: 'Search' });
  await fireEvent.click(search.container.querySelector('.search-icon svg')!);
  expect(search.getByLabelText('Search')).toHaveFocus();
  const select = render(Select, { label: 'Status', icon: 'product' });
  await fireEvent.click(select.container.querySelector('.icon svg')!);
  expect(select.getByLabelText('Status')).toHaveFocus();
});
it('allows readonly focus but never focuses disabled fields', async () => {
  const readonly = render(TextField, { label: 'Readonly', readOnly: true, prefix: '$' });
  await fireEvent.click(readonly.getByText('$'));
  expect(readonly.getByLabelText('Readonly')).toHaveFocus();
  const disabled = render(TextField, { label: 'Disabled', disabled: true, suffix: 'USD' });
  await fireEvent.click(disabled.getByText('USD'));
  expect(disabled.getByLabelText('Disabled')).not.toHaveFocus();
});
