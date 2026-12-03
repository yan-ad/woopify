import { expect, it } from 'vitest';
import { compile } from 'svelte/compiler';
import config from '../svelte.config.js';
it('uses matching wfy scoped classes in compiled markup and CSS', () => {
  const output = compile('<div>Example</div><style>div { color: red; }</style>', {
    filename: '/components/Example.svelte',
    generate: 'client',
    css: 'external',
    ...config.compilerOptions,
  });
  const scoped = output.css?.code.match(/wfy-[a-z0-9]+/)?.[0];
  expect(scoped).toBeTruthy();
  expect(output.js.code).toContain(scoped!);
  expect(output.css?.code).not.toMatch(/svelte-[a-z0-9]+/);
});
