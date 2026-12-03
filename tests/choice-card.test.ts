import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import ChoiceList from '../src/lib/components/forms/ChoiceList.svelte';
afterEach(cleanup);
it('renders selectable payment cards with graphics and accessible descriptions', async () => {
  const onchange = vi.fn();
  const { getByRole, container } = render(ChoiceList, {
    variant: 'card',
    label: 'Payment method',
    required: true,
    onchange,
    options: [
      { value: 'credit', label: 'KA Credit', details: 'Remaining credit', image: '/credit.svg' },
      { value: 'qris', label: 'QRIS', details: 'Maximum transaction', disabled: true },
    ],
  });
  const credit = getByRole('radio', { name: 'KA Credit' });
  expect(credit).toHaveAccessibleDescription('Remaining credit');
  expect(credit).toBeRequired();
  expect(container.querySelector('.card')).toBeNull();
  expect(container.querySelectorAll('.woopify-choice-card')).toHaveLength(2);
  expect(container.querySelector('.graphic img')).toHaveAttribute('src', '/credit.svg');
  await fireEvent.click(credit);
  expect(credit).toBeChecked();
  expect(credit.closest('label')).toHaveClass('selected');
  expect(onchange).toHaveBeenCalledOnce();
  expect(getByRole('radio', { name: 'QRIS' })).toBeDisabled();
});
it('supports multiple card selection without changing standard choices', async () => {
  const { getByRole } = render(ChoiceList, {
    variant: 'card',
    multiple: true,
    options: [
      { value: 'one', label: 'One' },
      { value: 'two', label: 'Two' },
    ],
  });
  await fireEvent.click(getByRole('checkbox', { name: 'One' }));
  await fireEvent.click(getByRole('checkbox', { name: 'Two' }));
  expect(getByRole('checkbox', { name: 'One' })).toBeChecked();
  expect(getByRole('checkbox', { name: 'Two' })).toBeChecked();
});

it('accepts icon components and exposes reactive selection state to checkIcon', async () => {
  const { default: Harness } = await import('./fixtures/ChoiceCheckIconHarness.svelte');
  const { container, getByRole } = render(Harness);
  expect(container.querySelector('.graphic svg')).not.toBeNull();
  expect(container.querySelector('[data-check-for="credit"]')).toHaveAttribute(
    'data-selected',
    'false',
  );
  expect(container.querySelector('[data-check-for="qris"]')).toHaveAttribute(
    'data-disabled',
    'true',
  );
  await fireEvent.click(getByRole('radio', { name: 'Credit' }));
  expect(container.querySelector('[data-check-for="credit"]')).toHaveAttribute(
    'data-selected',
    'true',
  );
});
it('disables every card through the list while preserving selected structure', () => {
  const { getByRole } = render(ChoiceList, {
    variant: 'card',
    disabled: true,
    value: 'credit',
    options: [
      { value: 'credit', label: 'Credit' },
      { value: 'qris', label: 'QRIS' },
    ],
  });
  const credit = getByRole('radio', { name: 'Credit' });
  expect(credit).toBeDisabled();
  expect(credit).toBeChecked();
  expect(credit.closest('label')).toHaveClass('disabled', 'selected');
  expect(getByRole('radio', { name: 'QRIS' })).toBeDisabled();
});
