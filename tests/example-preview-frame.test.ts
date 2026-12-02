import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import ExampleCard from '../src/docs/ExampleCard.svelte';
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it('expands the existing preview into a large dialog without a title or footer', async () => {
  const { getByRole, getByText, container } = render(ExampleCard, {
    index: 0,
    example: {
      title: 'Button example',
      description: '',
      nodes: [{ name: 'Button', props: {}, children: ['Save'] }],
      warnings: [],
      source: '',
    },
  });
  expect(getByText('Preview')).toBeInTheDocument();
  const save = getByRole('button', { name: 'Save' });
  save.dataset.preserved = 'yes';
  const expand = getByRole('button', { name: 'Expand preview' });
  await fireEvent.click(expand);
  const dialog = getByRole('dialog', { name: 'Expanded component preview' });
  expect(dialog.querySelector('header, footer, h1, .code-panel')).toBeNull();
  expect(dialog.contains(save)).toBe(true);
  expect(expand).toHaveAttribute('aria-expanded', 'true');
  await fireEvent.click(getByRole('button', { name: 'Close preview' }));
  expect(container.querySelector('.preview-home')?.contains(save)).toBe(true);
  expect(save.dataset.preserved).toBe('yes');
  expect(expand).toHaveAttribute('aria-expanded', 'false');
});
it('restores the preview when the browser closes the dialog', async () => {
  const { getByRole, container } = render(ExampleCard, {
    index: 1,
    example: { title: 'Text', description: '', nodes: ['Hello'], warnings: [], source: '' },
  });
  await fireEvent.click(getByRole('button', { name: 'Expand preview' }));
  container.querySelector('dialog')!.close();
  expect(container.querySelector('.preview-home')).toHaveTextContent('Hello');
});
