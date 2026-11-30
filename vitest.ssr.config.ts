import { defineConfig } from 'vitest/config';
import { compile } from 'svelte/compiler';
export default defineConfig({
  plugins: [
    {
      name: 'svelte-server-tests',
      transform(source, id) {
        if (id.endsWith('.svelte'))
          return compile(source, { filename: id, generate: 'server', dev: true }).js;
      },
    },
  ],
  test: { environment: 'node', include: ['tests/layout.test.ts'] },
});
