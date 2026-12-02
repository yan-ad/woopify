import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import DatePicker from '../src/lib/components/forms/DatePicker.svelte';

afterEach(cleanup);

describe('DatePicker keyboard navigation', () => {
  it('names the group, connects descriptions, and has one date tab stop', () => {
    const { getByRole, getByText, container } = render(DatePicker, {
      accessibilityLabel: 'Launch date',
      view: '2026-11',
      value: '2026-11-16',
      details: 'Choose a weekday',
      error: 'Date required',
    });
    const group = getByRole('group', { name: 'Launch date' });
    expect(container.querySelector('label, .field > .label')).toBeNull();
    expect(group).not.toHaveAttribute('aria-labelledby');
    expect(group.getAttribute('aria-describedby')?.split(' ')).toContain(
      getByText('Choose a weekday').id,
    );
    expect(group.getAttribute('aria-describedby')?.split(' ')).toContain(
      getByText('Date required').id,
    );
    expect(container.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
    expect(container.querySelector('[data-date][tabindex="0"]')).toHaveAttribute(
      'data-date',
      '2026-11-16',
    );
  });

  it('moves focus by day and week without selecting a value', async () => {
    const onchange = vi.fn();
    const { container } = render(DatePicker, { view: '2026-11', value: '2026-11-16', onchange });
    const date = (day: string) =>
      container.querySelector<HTMLButtonElement>(`[data-date="2026-11-${day}"]`)!;
    date('16').focus();
    await fireEvent.keyDown(date('16'), { key: 'ArrowRight' });
    expect(date('17')).toHaveFocus();
    await fireEvent.keyDown(date('17'), { key: 'ArrowDown' });
    expect(date('24')).toHaveFocus();
    await fireEvent.keyDown(date('24'), { key: 'ArrowUp' });
    expect(date('17')).toHaveFocus();
    await fireEvent.keyDown(date('17'), { key: 'ArrowLeft' });
    expect(date('16')).toHaveFocus();
    expect(onchange).not.toHaveBeenCalled();
    expect(date('16')).toHaveAttribute('aria-pressed', 'true');
  });

  it('moves to week boundaries and skips unavailable days', async () => {
    const { container } = render(DatePicker, {
      view: '2026-11',
      value: '2026-11-18',
      allowDays: 'monday,tuesday,wednesday,thursday,friday',
    });
    const date = (day: string) =>
      container.querySelector<HTMLButtonElement>(`[data-date="2026-11-${day}"]`)!;
    date('18').focus();
    await fireEvent.keyDown(date('18'), { key: 'Home' });
    expect(date('16')).toHaveFocus();
    await fireEvent.keyDown(date('16'), { key: 'End' });
    expect(date('20')).toHaveFocus();
    await fireEvent.keyDown(date('20'), { key: 'ArrowRight' });
    expect(date('23')).toHaveFocus();
  });

  it('changes months across year boundaries and emits one view event', async () => {
    const onviewchange = vi.fn();
    const { container } = render(DatePicker, {
      view: '2026-12',
      value: '2026-12-31',
      onviewchange,
    });
    const current = container.querySelector<HTMLButtonElement>('[data-date="2026-12-31"]')!;
    current.focus();
    await fireEvent.keyDown(current, { key: 'ArrowRight' });
    expect(container.querySelector('[data-date="2027-01-01"]')).toHaveFocus();
    expect(onviewchange).toHaveBeenCalledOnce();
    expect(onviewchange.mock.calls[0][0].detail).toBe('2027-01');
  });

  it('clamps month navigation and supports Shift for year navigation', async () => {
    const { container } = render(DatePicker, { view: '2028-01', value: '2028-01-31' });
    let current = container.querySelector<HTMLButtonElement>('[data-date="2028-01-31"]')!;
    current.focus();
    await fireEvent.keyDown(current, { key: 'PageDown' });
    current = container.querySelector<HTMLButtonElement>('[data-date="2028-02-29"]')!;
    expect(current).toHaveFocus();
    await fireEvent.keyDown(current, { key: 'PageUp', shiftKey: true });
    expect(container.querySelector('[data-date="2027-02-28"]')).toHaveFocus();
  });

  it('keeps the view when the next date is in a visible second month', async () => {
    const onviewchange = vi.fn();
    const { container } = render(DatePicker, {
      view: '2026-11',
      value: '2026-11-30',
      visibleMonths: 2,
      onviewchange,
    });
    const current = container.querySelector<HTMLButtonElement>('[data-date="2026-11-30"]')!;
    current.focus();
    await fireEvent.keyDown(current, { key: 'ArrowRight' });
    expect(container.querySelector('[data-date="2026-12-01"]')).toHaveFocus();
    expect(onviewchange).not.toHaveBeenCalled();
    expect(container.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1);
  });

  it('leaves focus in place when the destination month has no available dates', async () => {
    const onviewchange = vi.fn();
    const { container } = render(DatePicker, {
      view: '2026-11',
      value: '2026-11-16',
      allow: '2026-11',
      onviewchange,
    });
    const current = container.querySelector<HTMLButtonElement>('[data-date="2026-11-16"]')!;
    current.focus();
    await fireEvent.keyDown(current, { key: 'PageDown' });
    expect(current).toHaveFocus();
    expect(onviewchange).not.toHaveBeenCalled();
  });

  it('preserves native activation and selection callbacks', async () => {
    const onchange = vi.fn(),
      oninput = vi.fn();
    const { container } = render(DatePicker, {
      view: '2026-11',
      value: '2026-11-16',
      onchange,
      oninput,
    });
    const current = container.querySelector<HTMLButtonElement>('[data-date="2026-11-16"]')!;
    await expect(fireEvent.keyDown(current, { key: 'Enter' })).resolves.toBe(true);
    await fireEvent.click(current);
    expect(onchange).toHaveBeenCalledOnce();
    expect(oninput).toHaveBeenCalledOnce();
  });
});
it('uses secondary Woopify buttons for both month navigation controls', () => {
  const { getByRole } = render(DatePicker, { view: '2026-12' });
  for (const name of ['Previous month', 'Next month']) {
    const button = getByRole('button', { name });
    expect(button).toHaveClass('woopify-button');
    expect(button).toHaveAttribute('data-variant', 'secondary');
    expect(button.querySelector('svg')).not.toBeNull();
  }
});
