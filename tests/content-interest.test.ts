// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { interestTarget } from '../src/lib/components/content/interest';

it('dispatches shared interest commands and keeps overlapping focus/hover open', () => {
  const target = document.createElement('div');
  target.id = 'content-tip';
  const source = document.createElement('span');
  document.body.append(target, source);
  const events: { open: boolean; source: HTMLElement }[] = [];
  target.addEventListener('volaris-interest', (e) => events.push((e as CustomEvent).detail));
  const action = interestTarget(source, target.id)!;
  source.dispatchEvent(new Event('pointerenter'));
  source.dispatchEvent(new Event('focus'));
  source.dispatchEvent(new Event('pointerleave'));
  expect(events.map((e) => e.open)).toEqual([true]);
  source.dispatchEvent(new Event('blur'));
  expect(events.map((e) => e.open)).toEqual([true, false]);
  expect(events[0].source).toBe(source);
  source.dispatchEvent(new Event('focus'));
  action.destroy?.();
  expect(events.map((e) => e.open)).toEqual([true, false, true, false]);
  source.dispatchEvent(new Event('pointerenter'));
  expect(events).toHaveLength(4);
  target.remove();
  source.remove();
});
