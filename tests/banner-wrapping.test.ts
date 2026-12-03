import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Harness from './fixtures/BannerWrappingHarness.svelte';
afterEach(cleanup);
it('retains the complete long message and separate heading in a constrained container', () => {
  const { container, getByRole } = render(Harness);
  expect(getByRole('status')).toHaveTextContent('Instant Rates');
  expect(container.querySelector('.message')).toHaveTextContent(
    'time depending on each provider’s policies.',
  );
  expect(container.querySelector('.banner')).toHaveClass('has-heading');
  expect(container.querySelector('.message')?.parentElement).toHaveClass('content');
});
