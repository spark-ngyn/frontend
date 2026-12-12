// Drive-time isochrones (5/10/15 min) around a station, from a small travel-time model:
// local streets everywhere at LOCAL_KMH, the main roads in ROADS at their own speed. For each
// direction the ring sits where the quickest trip (straight on local streets, or onto the
// nearest main road and off again) takes the given minutes, so rings stretch along roads.
// Deterministic: same position, same shape.
import { distanceKm, kmToPx, pxToKm } from '../lib/geo';
import type { MapPoint } from '../types';
import { ROADS, nearestOnPolyline, type Road } from './model';

/** Average speed on local streets in West Surabaya, incl. junctions and traffic. */
const LOCAL_KMH = 16;
const ANGLES = 72;
const TOLERANCE_KM = pxToKm(0.5);

export const ISOCHRONE_STYLE = [
  { minutes: 15, fillOpacity: 0.07, dashed: true },
  { minutes: 10, fillOpacity: 0.11, dashed: false },
  { minutes: 5, fillOpacity: 0.16, dashed: false }
] as const;

export interface Isochrone {
  minutes: number;
  fillOpacity: number;
  dashed: boolean;
  /** Closed SVG path in px relative to the station. */
  path: string;
  /** Top of the ring (for its label), px relative to the station. */
  labelY: number;
  /** Furthest reach left/right and up/down, px from the station. */
  halfWidth: number;
  halfHeight: number;
}

interface Access {
  road: Road;
  /** Where the trip joins the road, and the hours it takes to get there. */
  entry: MapPoint;
  hours: number;
}

/** Where a point gets on or off a road: the nearest point, or the nearest gate on a toll road. */
function joinPoint(p: MapPoint, road: Road) {
  if (!road.gates) return nearestOnPolyline(p, road.path).point;
  return road.gates.reduce((a, b) => (distanceKm(p, b) < distanceKm(p, a) ? b : a));
}

function travelHours(origin: MapPoint, access: Access[], q: MapPoint) {
  let best = distanceKm(origin, q) / LOCAL_KMH;
  for (const a of access) {
    const exit = joinPoint(q, a.road);
    const h = a.hours + distanceKm(a.entry, exit) / a.road.kmh + distanceKm(exit, q) / LOCAL_KMH;
    if (h < best) best = h;
  }
  return best;
}

/** Light street-grid irregularity so rings away from main roads are not perfect circles. */
function wobble(theta: number, p: MapPoint) {
  return 1 + 0.05 * Math.sin(3 * theta + p.x * 0.004) + 0.035 * Math.sin(5 * theta + p.y * 0.005);
}

/** Circular [1 2 1] smoothing, twice. */
function smooth(values: number[]) {
  let v = values;
  for (let pass = 0; pass < 2; pass++) {
    v = v.map((x, i) => (v[(i - 1 + v.length) % v.length] + 2 * x + v[(i + 1) % v.length]) / 4);
  }
  return v;
}

const f = (v: number) => Math.round(v * 10) / 10;

/** Closed Catmull-Rom spline through the points, as cubic Béziers. */
function closedPath(points: MapPoint[]) {
  const n = points.length;
  let d = `M${f(points[0].x)} ${f(points[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return `${d}Z`;
}

/** 15, 10 and 5-minute rings around a station (largest first, for drawing order). */
export function isochrones(origin: MapPoint): Isochrone[] {
  const access: Access[] = ROADS.map((road) => {
    const entry = joinPoint(origin, road);
    return { road, entry, hours: distanceKm(origin, entry) / LOCAL_KMH };
  });
  const minutes = ISOCHRONE_STYLE.map((s) => s.minutes).toSorted((a, b) => a - b);
  // radii[ring][angle] in km
  const radii = minutes.map(() => Array.from({ length: ANGLES }, () => 0));

  for (let i = 0; i < ANGLES; i++) {
    const theta = (i / ANGLES) * 2 * Math.PI;
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);
    let r = 0;
    minutes.forEach((m, ring) => {
      const target = m / 60;
      // Travel time grows at most 1/LOCAL_KMH per km, so the ring is at least
      // (target − time) × LOCAL_KMH further out: step by that until it converges.
      for (let iter = 0; iter < 80; iter++) {
        const q = { x: origin.x + ux * kmToPx(r), y: origin.y + uy * kmToPx(r) };
        const gap = (target - travelHours(origin, access, q)) * LOCAL_KMH;
        if (gap < TOLERANCE_KM) break;
        r += gap;
      }
      radii[ring][i] = r * wobble(theta, origin);
    });
  }

  return ISOCHRONE_STYLE.map((style) => {
    const km = smooth(radii[minutes.indexOf(style.minutes)]);
    const points = km.map((r, i) => {
      const theta = (i / ANGLES) * 2 * Math.PI;
      return { x: Math.cos(theta) * kmToPx(r), y: Math.sin(theta) * kmToPx(r) };
    });
    return {
      ...style,
      path: closedPath(points),
      labelY: points[(ANGLES * 3) / 4].y,
      halfWidth: Math.max(...points.map((p) => Math.abs(p.x))),
      halfHeight: Math.max(...points.map((p) => Math.abs(p.y)))
    };
  });
}
