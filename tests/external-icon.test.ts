import { afterEach, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import Harness from './fixtures/ExternalIconHarness.svelte';
afterEach(cleanup);
it('renders external SVG content instead of a Polaris type and preserves its paint attributes', async () => {
  const { getByRole, rerender } = render(Harness);
  const wrapper = getByRole('img', { name: 'External search' });
  expect(wrapper).toHaveClass('external');
  expect(wrapper.querySelectorAll('svg')).toHaveLength(1);
  expect(wrapper.querySelector('svg')).toHaveAttribute('viewBox', '0 0 24 24');
  expect(wrapper.querySelector('svg')).toHaveAttribute('fill', 'none');
  expect(wrapper.querySelector('svg')).toHaveAttribute('stroke', 'currentColor');
  await rerender({ size: 'small' });
  expect(wrapper).toHaveClass('small');
});
