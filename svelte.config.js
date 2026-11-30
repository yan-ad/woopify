import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { compileStyle } from './scripts/styles.mjs';
export default {
  preprocess: [
    vitePreprocess(),
    {
      async style({ content, filename }) {
        return { code: await compileStyle(content, filename) };
      },
    },
  ],
};
