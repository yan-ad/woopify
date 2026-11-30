import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ThemeCustomizer from '../src/docs/ThemeCustomizer.svelte';
import { docsTheme, contrastRatio } from '../src/docs/docs-theme';
import { compileStyle, freezeTheme } from '../scripts/styles.mjs';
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
  for (const token of Object.keys(docsTheme('#101010')))
    document.documentElement.style.removeProperty(token);
  delete document.documentElement.dataset.woopifyPrimary;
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
  it('applies the input-only customizer and retains the theme across navigation', async () => {
    const { container, getByLabelText, unmount } = render(ThemeCustomizer);
    expect(container.querySelector('summary')).toBeNull();
    await fireEvent.input(getByLabelText('Primary color'), { target: { value: '#ffff00' } });
    await waitFor(() =>
      expect(document.documentElement.style.getPropertyValue('--woopify-primary')).toBe('#ffff00'),
    );
    expect(document.documentElement.style.getPropertyValue('--woopify-primary-foreground')).toBe(
      '#000000',
    );
    await unmount();
    expect(document.documentElement.style.getPropertyValue('--woopify-primary')).toBe('#ffff00');
  });
  it.each(['#F11C1C', '#FFFF00', '#008060', '#ffffff', '#101010', '#0000ff'])(
    'calculates readable docs accents for %s',
    (color) => {
      const theme = docsTheme(color);
      expect(
        contrastRatio(theme['--woopify-code-foreground'], theme['--woopify-code-background']),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(theme['--woopify-code-foreground'], theme['--woopify-code-header']),
      ).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme['--woopify-property-name'], '#ffffff')).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrastRatio(theme['--woopify-sidebar-indicator'], '#ffffff')).toBeGreaterThanOrEqual(
        3,
      );
    },
  );
});
