import { previewMarkup, type PreviewNode } from './playground-model';

export function exampleSource(nodes: (PreviewNode | string)[]) {
  const imports = new Set<string>();
  const end = '</' + 'script>';
  const bodies = nodes
    .filter((node): node is PreviewNode => typeof node !== 'string')
    .map((node) => {
      const source = previewMarkup(node.name, node.props, node.children, true);
      for (const match of source.matchAll(/import \{ ([^}]+) \}/g))
        for (const name of match[1].split(',')) imports.add(name.trim());
      return source.slice(source.indexOf(end) + end.length).trim();
    });
  return `<script lang="ts">\n  import { ${[...imports].join(', ')} } from '@yan-ad/woopify';\n${end}\n\n${bodies.join('\n\n')}`;
}
