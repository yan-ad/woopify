import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import Tooltip from '../src/lib/components/overlays/Tooltip.svelte';
import { interest } from '../src/lib/components/actions/commands';
afterEach(() => {
  cleanup();
  document.querySelectorAll('[data-tooltip-test]').forEach((node) => node.remove());
  vi.useRealTimers();
});
function source() {
  const button = document.createElement('button');
  button.dataset.tooltipTest = '';
  document.body.append(button);
  return button;
}
it('does not flash tooltips when quickly passing over adjacent triggers', async () => {
  vi.useFakeTimers();
  render(Tooltip, { id: 'tip-one', content: 'One' });
  render(Tooltip, { id: 'tip-two', content: 'Two' });
  const first = source(),
    second = source();
  interest('tip-one', true, first);
  await vi.advanceTimersByTimeAsync(100);
  interest('tip-one', false, first);
  interest('tip-two', true, second);
  await vi.advanceTimersByTimeAsync(200);
  expect(document.getElementById('tip-one')).toHaveAttribute('data-open', 'false');
  expect(document.getElementById('tip-two')).toHaveAttribute('data-open', 'false');
  await vi.advanceTimersByTimeAsync(100);
  expect(document.getElementById('tip-two')).toHaveAttribute('data-open', 'true');
  interest('tip-two', false, second);
  await tick();
  expect(document.getElementById('tip-two')).toHaveAttribute('data-open', 'false');
});
it('opens promptly for keyboard focus and closes an older visible tooltip', async () => {
  vi.useFakeTimers();
  render(Tooltip, { id: 'tip-one', content: 'One' });
  render(Tooltip, { id: 'tip-two', content: 'Two' });
  const first = source(),
    second = source();
  first.focus();
  interest('tip-one', true, first);
  await tick();
  expect(document.getElementById('tip-one')).toHaveAttribute('data-open', 'true');
  second.focus();
  interest('tip-two', true, second);
  await tick();
  expect(document.getElementById('tip-one')).toHaveAttribute('data-open', 'false');
  expect(document.getElementById('tip-two')).toHaveAttribute('data-open', 'true');
});
