import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { compileStyle } from './scripts/styles.mjs';
export default {
  compilerOptions: {
    cssHash: ({ hash, css, filename }) => `wfy-${hash(filename ?? css)}`,
  },
  preprocess: [
    vitePreprocess(),
    {
      async style({ content, filename }) {
        return { code: await compileStyle(content, filename) };
      },
    },
  ],
};
