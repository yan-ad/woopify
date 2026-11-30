import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ColorField from '../src/lib/components/forms/ColorField.svelte';
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe('ColorField picker', () => {
  it('opens the shared picker and synchronizes its value with the text input', async () => {
    const oninput = vi.fn(),
      onchange = vi.fn();
    const { getByRole, getByLabelText, container } = render(ColorField, {
      label: 'Brand color',
      value: '#008060',
      oninput,
      onchange,
    });
    const swatch = getByRole('button', { name: 'Choose color' });
    expect(container.querySelector('input[type="color"]')).toBeNull();
    expect(swatch).toHaveAttribute('aria-expanded', 'false');
    await fireEvent.click(swatch);
    expect(swatch).toHaveAttribute('aria-expanded', 'true');
    await fireEvent.input(getByRole('slider', { name: 'Hue', hidden: true }), {
      target: { value: '180' },
    });
    await waitFor(() => expect(getByLabelText('Brand color')).toHaveValue('#008080'));
    await waitFor(() => expect(oninput).toHaveBeenCalledOnce());
    expect(onchange).toHaveBeenCalledOnce();
    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(swatch).toHaveAttribute('aria-expanded', 'false');
  });
  it.each([{ disabled: true }, { readOnly: true }])(
    'disables picker activation for %j',
    (props) => {
      const { getByRole } = render(ColorField, { ...props, value: '#008060' });
      expect(getByRole('button', { name: 'Choose color' })).toBeDisabled();
    },
  );
});
