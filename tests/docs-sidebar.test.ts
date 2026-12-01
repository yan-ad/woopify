import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import Sidebar from '../src/docs/DocsSidebar.svelte';
afterEach(cleanup);
it('nests available section links under the current component', async () => {
  const onsection = vi.fn();
  const { getByLabelText, getByRole } = render(Sidebar, { route: 'badge', onsection });
  const sections = getByLabelText('Badge sections');
  expect(sections.querySelector('[aria-current="location"]')).toHaveTextContent('Properties');
  expect(getByRole('link', { name: 'Badge' })).toHaveAttribute('aria-current', 'page');
  await fireEvent.click(getByRole('link', { name: 'Best practices' }));
  expect(onsection).toHaveBeenCalledWith('docs-best-practices');
  expect(sections).toHaveTextContent('Limitations');
});
it('uses available Lucide icons for all sidebar controls and filters consistently', async () => {
  const { container, getByRole, queryByRole } = render(Sidebar, {
    route: 'icon',
    onsection: vi.fn(),
  });
  expect(container.querySelector('.back svg')).not.toBeNull();
  expect(container.querySelector('.filter svg')).not.toBeNull();
  for (const summary of container.querySelectorAll('nav summary'))
    expect(summary.querySelector('svg')).not.toBeNull();
  expect(container.textContent).not.toMatch(/[↶⇤↕☷›]/);
  await fireEvent.input(getByRole('searchbox', { name: 'Filter components' }), {
    target: { value: 'switch' },
  });
  expect(getByRole('link', { name: 'Switch' })).toBeInTheDocument();
  expect(queryByRole('link', { name: 'Badge' })).toBeNull();
});
