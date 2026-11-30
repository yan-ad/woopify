import { describe, expect, it } from 'vitest';
import { normalizeColor } from '../src/lib/components/forms/color-value';

describe('ColorField normalization', () => {
  it.each([
    ['#1a73e8', false, '#1A73E8'],
    ['#34a853', false, '#34A853'],
    ['rgba(0, 0, 0, 0.5)', true, '#00000080'],
    ['#00806069', false, '#008060'],
    ['#abc', true, '#AABBCCFF'],
    ['rgb(26, 115, 232)', false, '#1A73E8'],
  ])('normalizes %s with alpha=%s', (value, alpha, expected) => {
    expect(normalizeColor(value, alpha)).toBe(expected);
  });
  it('preserves incomplete and invalid text for editing', () => {
    expect(normalizeColor('#12', true)).toBe('#12');
    expect(normalizeColor('rgba(0, 0, 0, 2)', true)).toBe('rgba(0, 0, 0, 2)');
  });
});
