import type { PreviewNode } from './playground-model';
export function tableParts(nodes: (PreviewNode | string)[]) {
  const header = nodes.find(
    (n): n is PreviewNode => typeof n !== 'string' && n.name === 'TableHeaderRow',
  );
  const body = nodes.find((n): n is PreviewNode => typeof n !== 'string' && n.name === 'TableBody');
  return {
    headers: (header?.children ?? []).filter((n): n is PreviewNode => typeof n !== 'string'),
    rows: (body?.children ?? []).filter((n): n is PreviewNode => typeof n !== 'string'),
  };
}
export function nodeText(node: PreviewNode | string): string {
  return typeof node === 'string' ? node : node.children.map(nodeText).join('');
}
export function editTable(
  nodes: (PreviewNode | string)[],
  action: 'add-column' | 'remove-column' | 'add-row' | 'remove-row' | 'header' | 'cell',
  row = 0,
  column = 0,
  text = '',
) {
  const next = structuredClone(nodes);
  const { headers, rows } = tableParts(next);
  const header = next.find(
    (n): n is PreviewNode => typeof n !== 'string' && n.name === 'TableHeaderRow',
  )!;
  const body = next.find((n): n is PreviewNode => typeof n !== 'string' && n.name === 'TableBody')!;
  const cell = (): PreviewNode => ({ name: 'TableCell', props: {}, children: ['New value'] });
  if (action === 'add-column') {
    header.children.push({
      name: 'TableHeader',
      props: { listSlot: 'labeled' },
      children: [`Column ${headers.length + 1}`],
    });
    rows.forEach((r) => r.children.push(cell()));
  } else if (action === 'remove-column' && headers.length > 1) {
    header.children.splice(column, 1);
    rows.forEach((r) => r.children.splice(column, 1));
  } else if (action === 'add-row') {
    body.children.push({ name: 'TableRow', props: {}, children: headers.map(() => cell()) });
  } else if (action === 'remove-row') body.children.splice(row, 1);
  else if (action === 'header') headers[column].children = [text];
  else if (action === 'cell') {
    const target = rows[row].children[column] as PreviewNode;
    const badge = target.children[0];
    if (typeof badge !== 'string' && badge?.name === 'Badge') badge.children = [text];
    else target.children = [text];
  }
  return next;
}
