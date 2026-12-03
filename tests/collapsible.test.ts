import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import Collapsible from '../src/lib/components/layout/Collapsible.svelte';
import Demo from '../src/docs/CollapsibleDemo.svelte';
afterEach(cleanup);
it('uses native disclosure with controlled open state and standard chevron', async () => {
  const onopenchange = vi.fn();
  const { container, getByText, rerender } = render(Collapsible, {
    heading: 'Order #2714',
    onopenchange,
  });
  const details = container.querySelector('details')!;
  expect(details.open).toBe(false);
  expect(getByText('Order #2714').closest('summary')).not.toBeNull();
  expect(container.querySelector('.chevron svg')).not.toBeNull();
  details.open = true;
  await fireEvent(details, new Event('toggle'));
  expect(onopenchange).toHaveBeenCalledWith(true);
  await rerender({ open: false });
  expect(details.open).toBe(false);
});
it('supports defaultOpen and prevents disabled trigger activation', async () => {
  const { container } = render(Collapsible, {
    heading: 'Disabled order',
    defaultOpen: true,
    disabled: true,
  });
  const summary = container.querySelector('summary')!;
  expect(container.querySelector('details')!.open).toBe(true);
  expect(summary).toHaveAttribute('aria-disabled', 'true');
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  summary.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
});
it('includes migration examples with retained contents and documentation sections', async () => {
  const { container, getByRole } = render(Demo);
  expect(getByRole('heading', { name: 'Order information' })).toBeInTheDocument();
  const details = container.querySelector('details')!;
  expect(details.querySelector('.body')).toHaveTextContent('Seller Information');
  details.open = true;
  await fireEvent(details, new Event('toggle'));
  await waitFor(() => expect(details.open).toBe(true));
  for (const id of ['docs-playground', 'docs-properties', 'docs-examples'])
    expect(container.querySelector(`#${id}`)).not.toBeNull();
});
