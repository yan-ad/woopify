/** Project captures to the small, execution-free metadata consumed by the docs. */
export function docsMetadataPlugin() {
  return {
    name: 'woopify-docs-metadata',
    enforce: 'pre',
    apply: 'build',
    transform(source, id) {
      if (!/\/src\/docs\/reference-(playgrounds|examples|pages)\.json$/.test(id)) return;
      const data = JSON.parse(source);
      let result;
      if (id.endsWith('reference-playgrounds.json')) {
        result = {
          entries: data.entries.map((entry) => ({
            name: entry.name,
            playground: entry.playground
              ? {
                  controls: entry.playground.controls,
                  container: { boundingWidth: entry.playground.container?.boundingWidth },
                }
              : undefined,
          })),
        };
      } else if (id.endsWith('reference-examples.json')) {
        result = {
          entries: data.entries.map((entry) => ({
            name: entry.name,
            examples: entry.examples.map((example) => ({
              title: example.title,
              description: example.description,
              nodes: example.nodes,
              warnings: example.warnings,
              source: example.source,
            })),
          })),
        };
      } else {
        const prune = (value) =>
          Array.isArray(value)
            ? value.map(prune)
            : value && typeof value === 'object'
              ? Object.fromEntries(
                  Object.entries(value)
                    .filter(([key]) => !['paragraphs', 'provenance'].includes(key))
                    .map(([key, item]) => [key, prune(item)]),
                )
              : value;
        result = prune(data);
      }
      return { code: JSON.stringify(result), map: null };
    },
  };
}
