// Geometry of a UP3 area. Every area lives in the same world-pixel space (lib/geo.ts), so
// layers can be drawn together and screens only filter by area.
import type { MapPoint, Region } from '../types';
import { at } from './geo';

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export function inBounds(p: MapPoint, b: Bounds) {
  return p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
}

/** The area's box in world pixels. */
export function regionFrame(r: Region): Bounds {
  const nw = at(r.box.north, r.box.west);
  const se = at(r.box.south, r.box.east);
  return { x0: nw.x, y0: nw.y, x1: se.x, y1: se.y };
}

/** The area whose box holds this point, if any. */
export function regionAt(regions: Region[], p: MapPoint) {
  return regions.find((r) => inBounds(p, regionFrame(r)));
}

/** Whole area in view, for a map about 800 px wide. */
export function regionView(r: Region) {
  const f = regionFrame(r);
  return { center: at(r.center[0], r.center[1]), zoom: (0.66 * 1200) / (f.x1 - f.x0) };
}

/** 'UP3 Surabaya Barat' → 'Surabaya Barat'. */
export const shortUnit = (r: Region) => r.unit.replace(/^UP3 /, '');
