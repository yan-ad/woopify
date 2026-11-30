import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compileStyle } from './styles.mjs';
const staging = '.package-src';
await fs.rm(staging, { recursive: true, force: true });
await fs.cp('src/lib', staging, { recursive: true });
async function walk(dir) {
  for (const item of await fs.readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) await walk(file);
    else if (file.endsWith('.svelte')) {
      let text = await fs.readFile(file, 'utf8');
      const styles = [...text.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/g)];
      for (const match of styles)
        text = text.replace(
          match[0],
          `<style${match[1]}>${await compileStyle(match[2], file)}</style>`,
        );
      await fs.writeFile(file, text);
    }
  }
}
try {
  await walk(staging);
  const result = spawnSync('npx', ['svelte-package', '-i', staging, '-o', 'dist'], {
    stdio: 'inherit',
  });
  if (result.status !== 0) throw Error('Package build failed');
  await fs.copyFile('THIRD_PARTY_NOTICES.md', 'dist/THIRD_PARTY_NOTICES.md');
  await fs.copyFile('LICENSE', 'dist/LICENSE');
  console.log('Packaged scoped CSS, fixed Tailwind tokens, Svelte sources, and declarations.');
} finally {
  await fs.rm(staging, { recursive: true, force: true });
}
