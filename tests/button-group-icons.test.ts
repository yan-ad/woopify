import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import ComponentExamples from '../src/docs/ComponentExamples.svelte';
afterEach(cleanup);
it('documents joined icon-only secondary and primary actions with accessible labels', () => {
  const { getByRole } = render(ComponentExamples, { name: 'ButtonGroup' });
  const article = getByRole('heading', { name: 'Joined icon-only actions' }).closest('article')!;
  const group = article.querySelector('[role="group"][data-gap="none"]')!;
  expect(group.querySelectorAll('.woopify-button')).toHaveLength(3);
  for (const button of group.querySelectorAll('.woopify-button'))
    expect(button).toHaveAttribute('data-icon-only', 'true');
  expect(group.querySelector('[aria-label="Delete order"]')).toHaveAttribute(
    'data-variant',
    'primary',
  );
  expect(article.querySelector('.code-panel')).toHaveTextContent('gap={"none"}');
});
