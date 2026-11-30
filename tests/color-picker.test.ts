import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import ColorPicker from '../src/lib/components/forms/ColorPicker.svelte';

afterEach(cleanup);
describe('ColorPicker alpha', () => {
  it('uses only custom color controls, never a native color-dialog input', () => {
    const { container, getByRole } = render(ColorPicker, { value: '#008060' });
    expect(container.querySelector('input[type="color"]')).toBeNull();
    expect(getByRole('button', { name: 'Choose saturation and brightness' })).toBeEnabled();
  });
  it('places opacity after hue, outside the saturation surface', () => {
    const { container, getByRole } = render(ColorPicker, { alpha: true });
    const controls = container.querySelector('.controls')!;
    const opacity = getByRole('slider', { name: 'Opacity' });
    const hue = getByRole('slider', { name: 'Hue' });
    expect(opacity.parentElement).toBe(controls);
    expect(hue.nextElementSibling).toBe(opacity);
    expect(container.querySelector('.saturation')?.contains(opacity)).toBe(false);
  });
  it('reads initial alpha from eight-digit hex and updates form output', async () => {
    const oninput = vi.fn();
    const { getByRole, container } = render(ColorPicker, {
      value: '#13AE8899',
      alpha: true,
      name: 'brand',
      oninput,
    });
    const opacity = getByRole('slider', { name: 'Opacity' }) as HTMLInputElement;
    expect(Number(opacity.value)).toBeCloseTo(60);
    expect(opacity).toHaveAttribute('aria-valuetext', '60%');
    await fireEvent.input(opacity, { target: { value: '50' } });
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('#13AE8880');
    expect(oninput).toHaveBeenCalledOnce();
  });
  it('preserves alpha while changing hue and reacts to external value changes', async () => {
    const { getByRole, container, rerender } = render(ColorPicker, {
      value: '#13ae8899',
      alpha: true,
    });
    await fireEvent.input(getByRole('slider', { name: 'Hue' }), { target: { value: '180' } });
    expect((container.querySelector('input[type="hidden"]') as HTMLInputElement).value).toMatch(
      /99$/,
    );
    await rerender({ value: '#ff000033', alpha: true });
    expect(
      Number((getByRole('slider', { name: 'Opacity' }) as HTMLInputElement).value),
    ).toBeCloseTo(20);
  });
  it('does not render an opacity control without alpha', () => {
    const { queryByRole } = render(ColorPicker, { alpha: false });
    expect(queryByRole('slider', { name: 'Opacity' })).toBeNull();
  });
});
