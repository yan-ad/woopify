import { afterEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import ReferencePlayground from '../src/docs/ReferencePlayground.svelte';
import { editTable, tableParts } from '../src/docs/table-editor';
import { getDefinition } from '../src/docs/playground-model';
afterEach(cleanup);
it('keeps added and removed columns rectangular and preserves status badges', () => {
  const initial = getDefinition('Table').children;
  let nodes = editTable(initial, 'add-column');
  nodes = editTable(nodes, 'add-row');
  expect(tableParts(nodes).rows.every((r) => r.children.length === 3)).toBe(true);
  nodes = editTable(nodes, 'cell', 0, 1, 'Published');
  expect(JSON.stringify(tableParts(nodes).rows[0])).toContain('Badge');
  expect(JSON.stringify(tableParts(nodes).rows[0])).toContain('Published');
  nodes = editTable(nodes, 'remove-column', 0, 1);
  expect(tableParts(nodes).rows.every((r) => r.children.length === 2)).toBe(true);
  expect(tableParts(initial).headers).toHaveLength(2);
});
it('edits table headers and rows, updates source, and resets everything', async () => {
  const { getByRole, getByLabelText, container } = render(ReferencePlayground, { name: 'Table' });
  await fireEvent.click(getByRole('button', { name: 'Add column' }));
  expect(container.querySelectorAll('.preview th')).toHaveLength(3);
  await fireEvent.input(getByLabelText('Header 3'), { target: { value: 'Inventory' } });
  await fireEvent.click(getByRole('button', { name: 'Add row' }));
  expect(container.querySelectorAll('.preview tbody tr')).toHaveLength(3);
  await fireEvent.input(getByLabelText('Row 3, Inventory'), { target: { value: '42' } });
  expect(container.querySelector('pre')?.textContent).toContain('Inventory');
  expect(container.querySelector('pre')?.textContent).toContain('42');
  await fireEvent.click(getByRole('button', { name: 'Remove column 2' }));
  expect(container.querySelectorAll('.preview th')).toHaveLength(2);
  await fireEvent.click(getByRole('button', { name: 'Remove row 1' }));
  expect(container.querySelectorAll('.preview tbody tr')).toHaveLength(2);
  await fireEvent.click(getByRole('button', { name: 'Reset' }));
  expect(getByLabelText('Header 2')).toHaveValue('Status');
  expect(container.querySelectorAll('.preview tbody tr')).toHaveLength(2);
  expect(container.querySelector('pre')?.textContent).not.toContain('Inventory');
});
it('uses tertiary chevrons in the simulator, including while loading', async () => {
  const { getByRole } = render(ReferencePlayground, { name: 'Table' });
  await fireEvent.click(getByRole('checkbox', { name: 'paginate' }));
  await fireEvent.click(getByRole('checkbox', { name: 'hasNextPage' }));
  await fireEvent.click(getByRole('checkbox', { name: 'hasPreviousPage' }));
  for (const name of ['Previous', 'Next']) {
    const button = getByRole('button', { name });
    expect(button).toHaveAttribute('data-variant', 'tertiary');
    expect(button).toHaveAttribute('data-icon-only', 'true');
    expect(button.textContent?.trim()).toBe('');
    expect(button.querySelector('svg')).not.toBeNull();
    expect(button).toBeEnabled();
  }
  await fireEvent.click(getByRole('checkbox', { name: 'loading' }));
  expect(getByRole('button', { name: 'Previous' })).toBeDisabled();
  expect(getByRole('button', { name: 'Next' })).toBeDisabled();
});
