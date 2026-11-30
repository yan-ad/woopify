import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ThemeCustomizer from '../src/docs/ThemeCustomizer.svelte';
import { compileStyle, freezeTheme } from '../scripts/styles.mjs';
const tokens = [
  '--woopify-primary',
  '--woopify-primary-foreground',
  '--woopify-primary-hover',
  '--woopify-primary-pressed',
];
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
  for (const token of tokens) document.documentElement.style.removeProperty(token);
});

describe('public theme API', () => {
  it('freezes Tailwind internals without erasing public theme fallbacks', async () => {
    expect(freezeTheme('color:var(--woopify-primary, #101010); padding:var(--spacing, 4px);')).toBe(
      'color:var(--woopify-primary, #101010); padding:4px;',
    );
    const compiled = await compileStyle(
      "@reference 'tailwindcss'; .test { @apply flex; color:var(--woopify-primary, #101010); }",
      'theme-test.css',
    );
    expect(compiled).toContain('var(--woopify-primary, #101010)');
    expect(compiled).toContain('display: flex');
  });
  it('updates primary/contrast tokens and resets to stylesheet defaults', async () => {
    const { container, getByLabelText, getByRole } = render(ThemeCustomizer);
    await fireEvent.click(container.querySelector('summary')!);
    const input = getByLabelText('Primary color');
    await fireEvent.input(input, { target: { value: '#ffff00' } });
    await waitFor(() =>
      expect(
        document.documentElement.style.getPropertyValue('--woopify-primary').toLowerCase(),
      ).toBe('#ffff00'),
    );
    expect(document.documentElement.style.getPropertyValue('--woopify-primary-foreground')).toBe(
      '#000000',
    );
    await fireEvent.click(getByRole('button', { name: 'Reset theme' }));
    for (const token of tokens)
      expect(document.documentElement.style.getPropertyValue(token)).toBe('');
  });
  it('restores previous inline theme values on unmount', async () => {
    document.documentElement.style.setProperty('--woopify-primary', '#123456', 'important');
    const { unmount } = render(ThemeCustomizer);
    await unmount();
    expect(document.documentElement.style.getPropertyValue('--woopify-primary')).toBe('#123456');
    expect(document.documentElement.style.getPropertyPriority('--woopify-primary')).toBe(
      'important',
    );
  });
});
