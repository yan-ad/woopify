import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/svelte';
import Avatar from '../src/lib/components/content/Avatar.svelte';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('uses the compact avatar-specific small size', () => {
  const { getByRole } = render(Avatar, { size: 'small', initials: 'AJ', alt: 'Alice' });
  expect(getByRole('img')).toHaveStyle('--size: 24px');
});
it('chooses a fallback color once and preserves it through updates and image failure', async () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.4);
  const { container, rerender } = render(Avatar, { initials: 'AJ', alt: 'Alice' });
  const frame = container.firstElementChild as HTMLElement;
  const color = frame.style.getPropertyValue('--avatar-background');
  expect(color).toBe('#c923a4');
  await rerender({ initials: 'BP', src: '/missing.jpg' });
  await fireEvent.error(container.querySelector('img')!);
  expect(frame.style.getPropertyValue('--avatar-background')).toBe(color);
  expect(frame.textContent).toContain('BP');
  expect(random).toHaveBeenCalledOnce();
});
it.each([
  ['small-200', '20px'],
  ['small', '24px'],
  ['base', '28px'],
  ['large', '32px'],
  ['large-200', '40px'],
] as const)('renders Avatar size %s at %s', (size, pixels) => {
  const { getByRole } = render(Avatar, { size, initials: 'SC', alt: 'Customer' });
  expect(getByRole('img')).toHaveStyle(`--size: ${pixels}`);
});
