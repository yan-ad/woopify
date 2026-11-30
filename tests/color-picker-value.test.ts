import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ColorPicker from '../src/lib/components/forms/ColorPicker.svelte';
import PreviewTree from '../src/docs/PreviewTree.svelte';
afterEach(cleanup);
describe('ColorPicker value format and alpha overlay', () => {
  it('reports the hex color rather than the internal slider number from previews', async () => {
    const onchange = vi.fn();
    const { getByRole } = render(PreviewTree, {
      node: { name: 'ColorPicker', props: { value: '#00806069', alpha: true }, children: [] },
      onchange,
    });
    await fireEvent.input(getByRole('slider', { name: 'Opacity' }), { target: { value: '20' } });
    await waitFor(() => expect(onchange).toHaveBeenCalledWith('value', '#00806033'));
    expect(onchange).not.toHaveBeenCalledWith('value', '20');
  });
  it('keeps RGB values six-digit without alpha', async () => {
    const { container, getByRole } = render(ColorPicker, { value: '#008060', alpha: false });
    await fireEvent.input(getByRole('slider', { name: 'Hue' }), { target: { value: '180' } });
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('#008080');
  });
  it('uses eight-digit hex and opacity overlay when alpha is enabled', async () => {
    const { container, getByRole } = render(ColorPicker, { value: '#00806069', alpha: true });
    const saturation = container.querySelector<HTMLElement>('.saturation')!;
    expect(Number(saturation.style.getPropertyValue('--opacity'))).toBeCloseTo(0x69 / 255);
    expect(container.querySelector('input[aria-label="Opacity"]')).toBeTruthy();
    await fireEvent.input(getByRole('slider', { name: 'Opacity' }), { target: { value: '80' } });
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('#008060cc');
    const cursor = container.querySelector('.cursor') as HTMLElement;
    const before = [cursor.style.left, cursor.style.top];
    await fireEvent.input(getByRole('slider', { name: 'Opacity' }), { target: { value: '20' } });
    expect([cursor.style.left, cursor.style.top]).toEqual(before);
  });
});
