import { mapBoundaryOutline, type MapBoundary } from './map-boundary';
import type { MapPoint } from './map-picker-types';

/** Viewport-sized, pointer-transparent outside shading. No HTML strings or external assets. */
export function createBoundaryMask(target: HTMLElement) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'woopify-map-boundary-mask');
  svg.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:450;overflow:hidden;';
  path.setAttribute('fill', '#101828');
  path.setAttribute('fill-opacity', '0.38');
  path.setAttribute('fill-rule', 'evenodd');
  svg.append(path);
  let boundary: MapBoundary | undefined;
  let outline: MapPoint[] = [];
  return {
    setBoundary(next: MapBoundary | undefined) {
      boundary = next;
      outline = next ? mapBoundaryOutline(next) : [];
      if (!next) svg.remove();
    },
    draw(project: (point: MapPoint) => { x: number; y: number } | undefined) {
      if (!boundary) return;
      const width = target.clientWidth,
        height = target.clientHeight;
      const pixels = outline.map(project);
      if (
        !width ||
        !height ||
        pixels.some((point) => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y))
      )
        return;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      path.setAttribute(
        'd',
        `M0 0H${width}V${height}H0Z M${pixels.map((point) => `${point!.x},${point!.y}`).join('L')}Z`,
      );
      if (!svg.isConnected) target.append(svg);
    },
    destroy() {
      svg.remove();
      boundary = undefined;
      outline = [];
    },
  };
}
