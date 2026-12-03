import { expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import { minifyStyle } from '../scripts/package-styles.mjs';

it('minifies CSS without losing global selectors or public theme variables', () => {
  const css = `
    .button { color: var(--woopify-primary, #101010); padding: 0px 4px; }
    .button :global(svg) { width: 20px; height: 20px; }
    :global(.woopify-app) { background: white; }
    @media (prefers-reduced-motion: reduce) { .button { transition: none; } }
  `;
  const minified = minifyStyle(css, 'Button.svelte');
  expect(minified.length).toBeLessThan(css.length);
  expect(minified).toContain(':global(svg)');
  expect(minified).toContain('--woopify-primary');
  const output = compile(`<button class="button"><svg></svg></button><style>${minified}</style>`, {
    filename: 'Button.svelte',
    generate: 'client',
    css: 'external',
  });
  expect(output.css?.code).toContain('.woopify-app');
  expect(output.css?.code).not.toContain(':global');
  expect(output.css?.code).toContain('prefers-reduced-motion');
});
