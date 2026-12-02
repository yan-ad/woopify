import { expect, it } from 'vitest';
import { createTableScrollSync } from '../src/lib/components/layout/table-scroll';
it('does not reflect a mirrored header event back into a newer body scroll position', () => {
  const sync = createTableScrollSync();
  const body = document.createElement('div');
  const head = document.createElement('div');
  body.scrollLeft = 100;
  sync(body, head);
  expect(head.scrollLeft).toBe(100);
  body.scrollLeft = 120;
  sync(head, body);
  expect(body.scrollLeft).toBe(120);
  sync(body, head);
  expect(head.scrollLeft).toBe(120);
  head.scrollLeft = 160;
  sync(head, body);
  expect(body.scrollLeft).toBe(160);
});
it('supports negative RTL offsets and avoids redundant assignments', () => {
  const sync = createTableScrollSync();
  const body = document.createElement('div'),
    head = document.createElement('div');
  body.scrollLeft = -100;
  sync(body, head);
  expect(head.scrollLeft).toBe(-100);
  sync(head, body);
  expect(body.scrollLeft).toBe(-100);
});
