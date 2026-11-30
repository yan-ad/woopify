import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import OverviewDemo from '../src/docs/OverviewDemo.svelte';
afterEach(cleanup);
it('composes the overview from live Woopify controls', async () => {
  const { getByRole, getByLabelText, getByText } = render(OverviewDemo);
  expect(getByRole('button', { name: 'Publish' })).toHaveAttribute('data-variant', 'primary');
  await fireEvent.click(getByRole('button', { name: 'Publish' }));
  expect(getByRole('button', { name: 'Published' })).toBeInTheDocument();
  await fireEvent.click(getByRole('button', { name: 'Save changes' }));
  expect(getByRole('button', { name: 'Changes saved' })).toBeInTheDocument();
  await fireEvent.input(getByLabelText('Product title'), { target: { value: 'New tote' } });
  expect(getByText('Current title: New tote')).toBeInTheDocument();
  await fireEvent.click(getByRole('button', { name: 'Archive' }));
  expect(getByText('Archived')).toBeInTheDocument();
  await fireEvent.click(getByRole('button', { name: 'Reset demo' }));
  expect(getByLabelText('Product title')).toHaveValue('Everyday tote');
  expect(getByRole('button', { name: 'Publish' })).toBeInTheDocument();
});
