import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Build a real consumer, not the docs app. No benchmark files enter the npm tarball.
const directory = await fs.mkdtemp(path.resolve('.package-measure-'));
try {
  await fs.writeFile(
    path.join(directory, 'App.svelte'),
    '<script>import { Button } from "../dist/index.js";</script><Button>Save</Button>',
  );
  const entry = path.join(directory, 'main.js');
  await fs.writeFile(
    entry,
    'import {mount} from "svelte";import App from "./App.svelte";mount(App,{target:document.body});',
  );
  const result = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [svelte({ configFile: false })],
    build: { write: false, minify: true, rolldownOptions: { input: entry } },
  });
  const output = Array.isArray(result) ? result.flatMap((r) => r.output) : result.output;
  const chunks = output.filter((item) => item.type === 'chunk');
  const initial = new Set();
  function visit(chunk) {
    if (initial.has(chunk.fileName)) return;
    initial.add(chunk.fileName);
    for (const name of chunk.imports) {
      const dependency = chunks.find((item) => item.fileName === name);
      if (dependency) visit(dependency);
    }
  }
  chunks.filter((item) => item.isEntry).forEach(visit);
  const initialChunks = chunks.filter((item) => initial.has(item.fileName));
  const initialBytes = initialChunks.reduce((sum, item) => sum + Buffer.byteLength(item.code), 0);
  if (initialBytes > 65_000) throw new Error(`Button entry exceeds 65 KB: ${initialBytes}`);
  if (!chunks.some((item) => !initial.has(item.fileName)))
    throw new Error('Expected the loading animation to remain an on-demand chunk');
  if (
    initialChunks.some((item) =>
      Object.keys(item.modules).some((name) => /@alerix|@tanstack|map-picker-adapters/.test(name)),
    )
  )
    throw new Error('Unused heavyweight dependency entered the Button entry bundle');
  console.table(
    output.map((item) => {
      const content = item.type === 'chunk' ? item.code : item.source;
      return {
        file: item.fileName,
        loading: initial.has(item.fileName)
          ? 'initial'
          : item.type === 'asset'
            ? 'asset'
            : 'on demand',
        bytes: Buffer.byteLength(content),
        gzip: gzipSync(content).length,
      };
    }),
  );
} finally {
  await fs.rm(directory, { recursive: true, force: true });
}
