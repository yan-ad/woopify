import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { mapPickerIframeDocsPlugin } from './src/docs/map-picker-iframe-plugin.js';
import { docsMetadataPlugin } from './scripts/docs-build.mjs';
export default defineConfig({
  plugins: [docsMetadataPlugin(), mapPickerIframeDocsPlugin(), tailwindcss(), svelte()],
  server: { host: '0.0.0.0' },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'reference-pages', test: /reference-pages\.json/ },
            { name: 'reference-examples', test: /reference-examples\.json/ },
            { name: 'reference-playgrounds', test: /reference-playgrounds\.json/ },
            { name: 'woopify-components', test: /\/src\/lib\// },
            { name: 'lucide', test: /\/node_modules\/@lucide\// },
            { name: 'tanstack-table', test: /\/node_modules\/@tanstack\// },
          ],
        },
      },
    },
  },
});
