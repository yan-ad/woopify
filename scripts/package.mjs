import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compileStyle } from './styles.mjs';
import { minifyComponentStyles } from './package-styles.mjs';
import { buildMapPickerIframe } from './build-map-picker-iframe.mjs';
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
  await fs.rm('dist', { recursive: true, force: true });
  await walk(staging);
  const result = spawnSync('npx', ['svelte-package', '-i', staging, '-o', 'dist'], {
    stdio: 'inherit',
  });
  if (result.status !== 0) throw Error('Package build failed');
  await minifyComponentStyles('dist');
  await buildMapPickerIframe();
  await verifyEsm('dist');
  await verifyProviderAgnostic('dist');
  await fs.copyFile('THIRD_PARTY_NOTICES.md', 'dist/THIRD_PARTY_NOTICES.md');
  await fs.copyFile('LICENSE', 'dist/LICENSE');
  console.log('Packaged scoped CSS, fixed Tailwind tokens, Svelte sources, and declarations.');
} finally {
  await fs.rm(staging, { recursive: true, force: true });
}

/** Keep .js ESM output; package.json declares type: module and rejects require. */
async function verifyEsm(directory) {
  for (const item of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) {
      await verifyEsm(file);
      continue;
    }
    if (/\.(?:cjs|cts)$/.test(file)) throw new Error(`CommonJS artifact is not supported: ${file}`);
    if (!file.endsWith('.js') && !file.endsWith('.mjs')) continue;
    const source = await fs.readFile(file, 'utf8');
    if (/\b(?:module\.exports|exports\.[a-zA-Z_$]|require\s*\()/.test(source))
      throw new Error(`CommonJS code is not supported: ${file}`);
    const result = spawnSync(process.execPath, ['--input-type=module', '--check'], {
      input: source,
      encoding: 'utf8',
    });
    if (result.status !== 0) throw new Error(`Invalid ESM output: ${file}\n${result.stderr}`);
  }
}

async function verifyProviderAgnostic(directory) {
  for (const item of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) {
      await verifyProviderAgnostic(file);
      continue;
    }
    if (/\.(?:woff2?|ttf|otf|eot)$/i.test(file))
      throw new Error(`Font asset in component package: ${file}`);
    if (!/\.(?:svelte|js|mjs|ts|css)$/.test(file)) continue;
    const source = await fs.readFile(file, 'utf8');
    if (
      /(?:from\s*|import\s*\()['"](?:@lucide|lucide|@tabler|@shopify\/polaris-icons|@fontsource)/.test(
        source,
      ) ||
      /@font-face/.test(source)
    )
      throw new Error(`Font/icon provider bundled in component package: ${file}`);
  }
}
