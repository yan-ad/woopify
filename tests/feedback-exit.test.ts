import { afterEach, expect, it, vi } from 'vitest';
import { feedbackExit } from '../src/lib/utilities/feedback-exit';
afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});
it('keeps the visual surface until upward exit finishes, then restores hidden styling', async () => {
  const node = document.createElement('div');
  document.body.append(node);
  let finish!: () => void;
  const cancel = vi.fn();
  const animate = vi.fn(
    () =>
      ({
        finished: new Promise<void>((resolve) => (finish = resolve)),
        cancel,
      }) as unknown as Animation,
  );
  node.animate = animate;
  const action = feedbackExit(node, true);
  node.hidden = true;
  action.update(false);
  expect(node.style.display).toBe('flex');
  expect(animate).toHaveBeenCalledWith(
    expect.arrayContaining([expect.objectContaining({ opacity: 0 })]),
    expect.objectContaining({ duration: 300 }),
  );
  finish();
  await Promise.resolve();
  await Promise.resolve();
  expect(node.style.display).toBe('');
  expect(node.hidden).toBe(true);
  expect(cancel).toHaveBeenCalled();
  action.destroy();
});
it('cancels an outgoing animation if feedback is reopened', () => {
  const node = document.createElement('div');
  document.body.append(node);
  const cancel = vi.fn();
  node.animate = vi.fn(
    () => ({ finished: new Promise<void>(() => {}), cancel }) as unknown as Animation,
  );
  const action = feedbackExit(node, true);
  action.update(false);
  action.update(true);
  expect(cancel).toHaveBeenCalledOnce();
  expect(node.style.display).toBe('');
  action.destroy();
});
