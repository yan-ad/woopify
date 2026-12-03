import path from 'node:path';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export async function buildMapPickerIframe() {
  await build({
    configFile: false,
    publicDir: false,
    root: path.resolve('src/embeds/map-picker-iframe'),
    base: './',
    plugins: [svelte({ configFile: path.resolve('svelte.config.js') })],
    build: { outDir: path.resolve('dist/map-picker-iframe'), emptyOutDir: true },
  });
  await build({
    configFile: false,
    publicDir: false,
    build: {
      outDir: 'dist/map-picker-iframe',
      emptyOutDir: false,
      lib: {
        entry: 'src/lib/embeds/map-picker-iframe.ts',
        formats: ['es'],
        fileName: () => 'bridge.js',
      },
    },
  });
}
