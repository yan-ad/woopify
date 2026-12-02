import { afterEach, expect, it, vi } from 'vitest';
import { isAnchorVisible, observeAnchor } from '../src/lib/components/overlays/anchor-visibility';
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
function anchor() {
  const parent = document.createElement('div');
  const node = document.createElement('button');
  parent.append(node);
  document.body.append(parent);
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: 10,
    right: 50,
    bottom: 40,
    width: 40,
    height: 30,
  } as DOMRect);
  return { parent, node };
}
it('recognizes visible and partially visible anchors but rejects offscreen anchors', () => {
  const { node } = anchor();
  expect(isAnchorVisible(node)).toBe(true);
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: -10,
    right: 50,
    bottom: 5,
    width: 40,
    height: 15,
  } as DOMRect);
  expect(isAnchorVisible(node)).toBe(true);
  vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: -50,
    right: 50,
    bottom: -10,
    width: 40,
    height: 40,
  } as DOMRect);
  expect(isAnchorVisible(node)).toBe(false);
});
it('detects hidden ancestors, removal and overflow clipping', () => {
  const { parent, node } = anchor();
  parent.hidden = true;
  expect(isAnchorVisible(node)).toBe(false);
  parent.hidden = false;
  parent.style.overflow = 'hidden';
  vi.spyOn(parent, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 100,
    right: 200,
    bottom: 200,
  } as DOMRect);
  expect(isAnchorVisible(node)).toBe(false);
  parent.style.overflow = '';
  node.remove();
  expect(isAnchorVisible(node)).toBe(false);
});
it('observes ancestor visibility changes and disconnects on cleanup', async () => {
  const { parent, node } = anchor();
  const update = vi.fn();
  const stop = observeAnchor(node, update);
  parent.hidden = true;
  await Promise.resolve();
  expect(update).toHaveBeenCalled();
  stop();
  update.mockClear();
  parent.hidden = false;
  await Promise.resolve();
  expect(update).not.toHaveBeenCalled();
});
