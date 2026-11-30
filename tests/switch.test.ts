import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Switch from '../src/lib/components/forms/Switch.svelte';
import SwitchPlayground from '../src/docs/SwitchPlayground.svelte';

afterEach(cleanup);

describe('Switch', () => {
  it('uses a native checkbox with switch semantics and forwards events', async () => {
    const oninput = vi.fn(),
      onchange = vi.fn();
    const { getByRole, getByText } = render(Switch, { label: 'Notifications', oninput, onchange });
    const input = getByRole('switch', { name: 'Notifications' });
    expect(input).toHaveAttribute('type', 'checkbox');
    expect(input).toHaveAttribute('switch');
    await fireEvent.click(getByText('Notifications'));
    expect(input).toBeChecked();
    expect(oninput).toHaveBeenCalledOnce();
    expect(onchange).toHaveBeenCalledOnce();
  });
  it('replaces details with an associated live error message', () => {
    const { getByRole, getByText, queryByText } = render(Switch, {
      label: 'Terms',
      details: 'Help text',
      error: 'Agreement required',
    });
    expect(queryByText('Help text')).toBeNull();
    const error = getByText('Agreement required').parentElement!;
    expect(error).toHaveAttribute('aria-live', 'polite');
    expect(getByRole('switch')).toHaveAttribute('aria-describedby', error.id);
    expect(getByRole('switch')).toHaveAttribute('aria-invalid', 'true');
    expect(error.querySelector('svg')).not.toBeNull();
  });
  it('keeps read-only switches unchanged', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(Switch, {
      label: 'Locked',
      checked: true,
      readOnly: true,
      onchange,
    });
    await fireEvent.click(getByRole('switch'));
    expect(getByRole('switch')).toBeChecked();
    expect(onchange).not.toHaveBeenCalled();
  });
  it('preserves disabled state and accessible naming with exclusive labels', () => {
    const { getByRole } = render(Switch, {
      label: 'Notifications',
      labelAccessibilityVisibility: 'exclusive',
      accessibilityLabel: 'Email notifications',
      disabled: true,
    });
    expect(getByRole('switch', { name: 'Email notifications' })).toBeDisabled();
  });
  it('submits its configured value only when checked', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const { getByRole } = render(Switch, {
      target: form,
      props: { label: 'Notifications', name: 'notifications', value: 'enabled' },
    });
    expect(new FormData(form).has('notifications')).toBe(false);
    await fireEvent.click(getByRole('switch'));
    expect(new FormData(form).get('notifications')).toBe('enabled');
    form.remove();
  });
  it('synchronizes playground controls and generated code with the live switch', async () => {
    const oncode = vi.fn();
    const { getByRole, getByLabelText } = render(SwitchPlayground, { oncode });
    const input = getByRole('switch', { name: 'Enable notifications' });
    expect(input).toBeChecked();
    await fireEvent.click(input);
    expect(getByLabelText('checked')).not.toBeChecked();
    await fireEvent.input(getByLabelText('error'), { target: { value: 'Required setting' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(oncode.mock.lastCall?.[0]).toContain('Required setting');
  });
});
