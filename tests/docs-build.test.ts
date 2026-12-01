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
