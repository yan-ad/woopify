import fs from 'node:fs/promises';
import path from 'node:path';
import { transform } from 'lightningcss';

/** Minify styles only after preprocessing; retain Svelte's :global selectors verbatim. */
export function minifyStyle(css, filename) {
  return transform({ filename, code: Buffer.from(css), minify: true }).code.toString();
}

export async function minifyComponentStyles(directory) {
  for (const item of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) await minifyComponentStyles(file);
    else if (file.endsWith('.svelte')) {
      const source = await fs.readFile(file, 'utf8');
      const result = source.replace(
        /<style([^>]*)>([\s\S]*?)<\/style>/g,
        (_, attrs, css) => `<style${attrs}>${minifyStyle(css, file)}</style>`,
      );
      await fs.writeFile(file, result);
    }
  }
}
