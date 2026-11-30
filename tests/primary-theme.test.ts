import { expect, it } from 'vitest';
import { primaryTheme } from '../src/lib/theme';
it('prefers white for saturated red and deepens it enough for readable white text', () => {
  const theme = primaryTheme('#F11C1C');
  expect(theme.foreground).toBe('#ffffff');
  expect(theme.adjusted).toBe(true);
  const rgb = [1, 3, 5]
    .map((offset) => parseInt(theme.primary.slice(offset, offset + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  expect(
    1.05 / (rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 + 0.05),
  ).toBeGreaterThanOrEqual(4.5);
});
it('keeps dark defaults and accessible green unchanged, with white foregrounds', () => {
  expect(primaryTheme('#101010')).toMatchObject({
    primary: '#101010',
    foreground: '#ffffff',
    hover: '#0a0a0a',
    adjusted: false,
  });
  expect(primaryTheme('#008060')).toMatchObject({
    primary: '#008060',
    foreground: '#ffffff',
    adjusted: false,
  });
});
it('uses black for light backgrounds', () => {
  expect(primaryTheme('#ffff00').foreground).toBe('#000000');
  expect(primaryTheme('#ffffff').foreground).toBe('#000000');
});
