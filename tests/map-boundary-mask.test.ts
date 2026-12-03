import { expect, it, vi } from 'vitest';
import { createBoundaryMask } from '../src/lib/components/forms/map-boundary-mask';

it('shades outside the projected circle with a transparent hole and does not intercept input', () => {
  const target = document.createElement('div');
  Object.defineProperties(target, { clientWidth: { value: 640 }, clientHeight: { value: 320 } });
  document.body.append(target);
  const mask = createBoundaryMask(target);
  mask.setBoundary({ center: { lat: 0, lng: 0 }, radius: 1000 });
  const project = vi.fn(({ lat, lng }) => ({ x: 320 + lng * 1000, y: 160 - lat * 1000 }));
  mask.draw(project);
  const svg = target.querySelector('svg')!;
  expect(svg.getAttribute('viewBox')).toBe('0 0 640 320');
  expect(svg.style.pointerEvents).toBe('none');
  // Leaflet's entire map pane is z-index 400; the mask must sit above it.
  expect(Number(svg.style.zIndex)).toBeGreaterThan(400);
  expect(Number(svg.style.zIndex)).toBeLessThan(800);
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  const path = svg.querySelector('path')!;
  expect(path.getAttribute('fill-rule')).toBe('evenodd');
  expect(path.getAttribute('d')).toMatch(/^M0 0H640V320H0Z M/);
  expect(project).toHaveBeenCalledTimes(361);
  mask.setBoundary(undefined);
  expect(target.querySelector('svg')).toBeNull();
  mask.draw(project);
  expect(target.querySelector('svg')).toBeNull();
  mask.setBoundary({ center: { lat: 0, lng: 0 }, radius: 2000 });
  mask.draw(project);
  expect(target.querySelector('svg')).not.toBeNull();
  mask.destroy();
  expect(target.querySelector('svg')).toBeNull();
  target.remove();
});
