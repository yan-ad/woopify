import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { TextField, TextArea, DateField, Select } from '../src/lib';
afterEach(cleanup);
it.each([false, true])('keeps readonly text fields namespaced (readOnly=%s)', (readOnly) => {
  const { getByRole } = render(TextField, { label: 'Title', value: 'Snowboard', readOnly });
  const input = getByRole('textbox');
  expect(input).toHaveClass('woopify-input');
  expect((input as HTMLInputElement).readOnly).toBe(readOnly);
});
it('preserves disabled and error semantics while using scoped field resets', () => {
  const { getByRole } = render(TextArea, {
    label: 'Description',
    disabled: true,
    error: 'Required',
  });
  expect(getByRole('textbox')).toHaveClass('woopify-input');
  expect(getByRole('textbox')).toBeDisabled();
  expect(getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
});
it('namespaces date and select controls without changing their native semantics', () => {
  const date = render(DateField, { label: 'Date', readOnly: true, value: '2024-01-01' }).getByRole(
    'textbox',
  );
  expect(date).toHaveClass('woopify-input');
  expect(date).toHaveValue('January 1, 2024');
  const select = render(Select, {
    label: 'Status',
    disabled: true,
    options: [{ value: 'active', label: 'Active' }],
  }).getByRole('combobox');
  expect(select).toHaveClass('woopify-select-trigger');
  expect(select).toBeDisabled();
});
it('renders inline details and errors without the WordPress notice class', () => {
  const { container, getByRole } = render(TextField, {
    label: 'Brand color',
    details: 'Use a hex color',
    error: 'Please enter a valid color format',
  });
  const message = container.querySelector('.details.is-error')!;
  expect(message).not.toHaveClass('error');
  expect(message).toHaveAttribute('aria-live', 'polite');
  expect(getByRole('textbox').getAttribute('aria-describedby')).toContain(
    container.querySelector('[id$="-error"]')!.id,
  );
  expect(message).toHaveTextContent('Please enter a valid color format');
});
