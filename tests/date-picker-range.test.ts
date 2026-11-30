import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import DatePicker from '../src/lib/components/forms/DatePicker.svelte';
afterEach(cleanup);
it('renders a complete month for the reference auto mode', () => {
  const { container } = render(DatePicker, { visibleMonths: 'auto', view: '2026-09' });
  expect(container.querySelectorAll('.month')).toHaveLength(1);
  expect(container.querySelectorAll('[data-date]')).toHaveLength(30);
});
it('distinguishes black range endpoints from the continuous interior band', () => {
  const { container } = render(DatePicker, {
    type: 'range',
    view: '2025-05',
    value: '2025-05-28--2025-05-31',
  });
  expect(container.querySelector('[data-date="2025-05-28"]')).toHaveClass(
    'selected',
    'range-start',
  );
  expect(container.querySelector('[data-date="2025-05-31"]')).toHaveClass('selected', 'range-end');
  expect(container.querySelector('[data-date="2025-05-29"]')).toHaveClass('range-between');
  expect(container.querySelector('[data-date="2025-05-29"]')).not.toHaveClass('selected');
});
it('renders aligned headings for consecutive months and a cross-month range', async () => {
  const { container, getByRole } = render(DatePicker, {
    type: 'range',
    visibleMonths: 2,
    view: '2025-05',
    value: '2025-05-20--2025-06-10',
  });
  expect(
    [...container.querySelectorAll('.month-heading')].map((e) =>
      e.textContent?.replace(/\s+/g, ' ').trim(),
    ),
  ).toEqual(['May2025', 'June2025']);
  expect(container.querySelector('[data-date="2025-06-01"]')).toHaveClass('range-between');
  await fireEvent.click(getByRole('button', { name: 'Next month' }));
  expect(container.querySelector('.month-heading')).toHaveTextContent('June');
});
it('allows a same-day range without endpoint arrows or a range band', async () => {
  const { container, getByRole } = render(DatePicker, { type: 'range', view: '2025-05' });
  const day = getByRole('button', { name: /May 28, 2025/ });
  await fireEvent.click(day);
  await fireEvent.click(day);
  expect(container.querySelector('input[type=hidden]')).toHaveValue('2025-05-28--2025-05-28');
  expect(day).toHaveClass('selected');
  expect(day).not.toHaveClass('range-start', 'range-end');
});
