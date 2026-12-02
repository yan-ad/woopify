import { expect, it } from 'vitest';
import { docsMetadataPlugin } from '../scripts/docs-build.mjs';
it('excludes capture-only HTML while keeping live playground controls', () => {
  const plugin = docsMetadataPlugin();
  const result = plugin.transform(
    JSON.stringify({
      entries: [
        {
          name: 'Button',
          playground: {
            controls: [{ property: 'loading' }],
            container: { boundingWidth: 320 },
            subject: { outerHTML: '<captured-markup />' },
          },
        },
      ],
    }),
    '/repo/src/docs/reference-playgrounds.json',
  );
  if (!result) throw new Error('Expected a projected metadata result');
  expect(JSON.parse(result.code)).toEqual({
    entries: [
      {
        name: 'Button',
        playground: { controls: [{ property: 'loading' }], container: { boundingWidth: 320 } },
      },
    ],
  });
  expect(result.code).not.toContain('captured-markup');
});
it('does not alter unrelated JSON or original source files', () => {
  expect(docsMetadataPlugin().transform('{}', '/repo/src/docs/catalog.json')).toBeUndefined();
});
it('keeps the default component build separate from the docs build', async () => {
  const { readFile } = await import('node:fs/promises');
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  expect(pkg.scripts.build).toBe('npm run package');
  expect(pkg.scripts['build:docs']).toBe('vite build --outDir build');
  expect(pkg.files).toEqual(['dist']);
  const packaging = await readFile('scripts/package.mjs', 'utf8');
  expect(packaging).toContain("fs.cp('src/lib', staging");
});
