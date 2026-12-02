/** Mirror scroll offsets without writing reflected events back into an active smooth scroll. */
export function createTableScrollSync() {
  const expected = new WeakMap<HTMLElement, number>();
  return (source: HTMLElement, target: HTMLElement | undefined) => {
    const position = source.scrollLeft;
    const mirrored = expected.get(source);
    expected.delete(source);
    if (mirrored !== undefined && Math.abs(mirrored - position) < 1) return;
    if (!target || Math.abs(target.scrollLeft - position) < 1) return;
    target.scrollLeft = position;
    expected.set(target, target.scrollLeft);
  };
}
