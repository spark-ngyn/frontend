import type { MapPoint } from '../types';

/**
 * Georeference for the "world pixel" space every map overlay is drawn in.
 *
 * Overlays (pins, hexagons, feeder lines, rings) keep using plain pixels: a 1200 × 900
 * rectangle over UP3 Surabaya Barat, from Pakal/Benowo (north-west) to Wiyung and Ciputra
 * World (south-east). Pixels map linearly onto Web Mercator, so on the real map the
 * overlay layer only needs one translate + uniform scale.
 */
export const WORLD = { width: 1200, height: 900 };

const NORTH_WEST = { lat: -7.212, lng: 112.6 };
const SOUTH_LAT = -7.322;

const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
};
const lngOf = (x: number) => x * 360 - 180;
const latOf = (y: number) => (360 / Math.PI) * Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) - 90;

const X0 = mercX(NORTH_WEST.lng);
const Y0 = mercY(NORTH_WEST.lat);
/** Mercator units per world pixel (same on both axes, so shapes are not stretched). */
export const MERC_PER_PX = (mercY(SOUTH_LAT) - Y0) / WORLD.height;

const EARTH_CIRCUMFERENCE_M = 40_075_016.686;
const MID_LAT = (NORTH_WEST.lat + SOUTH_LAT) / 2;
/** Ground metres per world pixel (≈ 13,6 m) at this latitude. */
export const METERS_PER_PX =
  MERC_PER_PX * EARTH_CIRCUMFERENCE_M * Math.cos((MID_LAT * Math.PI) / 180);

export type LngLat = [lng: number, lat: number];

export function pxToLngLat(p: MapPoint): LngLat {
  return [lngOf(X0 + p.x * MERC_PER_PX), latOf(Y0 + p.y * MERC_PER_PX)];
}

export function lngLatToPx(lng: number, lat: number): MapPoint {
  return { x: (mercX(lng) - X0) / MERC_PER_PX, y: (mercY(lat) - Y0) / MERC_PER_PX };
}

/** Shorthand for data files: real coordinates in, rounded world pixels out. */
export function at(lat: number, lng: number): MapPoint {
  const p = lngLatToPx(lng, lat);
  return { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
}

export const pxToKm = (px: number) => (px * METERS_PER_PX) / 1000;
export const kmToPx = (km: number) => (km * 1000) / METERS_PER_PX;

/** Distance between two world points in km. */
export function distanceKm(a: MapPoint, b: MapPoint) {
  return pxToKm(Math.hypot(a.x - b.x, a.y - b.y));
}

// MapLibre uses 512 px tiles: world size = 512 · 2^zoom. Our "scale" k is screen px per
// world px, so k = 512 · 2^zoom · MERC_PER_PX.
export const scaleToZoom = (k: number) => Math.log2(k / (512 * MERC_PER_PX));
export const zoomToScale = (zoom: number) => 512 * 2 ** zoom * MERC_PER_PX;

const decimal = (v: number) => v.toFixed(4).replace('.', ',');

/** "-7,2891, 112,6512" in Indonesian notation. */
export function formatCoords(p: MapPoint) {
  const [lng, lat] = pxToLngLat(p);
  return `${decimal(lat)}, ${decimal(lng)}`;
}

/** Closest point on a line, its distance, and the direction of the line there. */
export function nearestOnPolyline(p: MapPoint, path: MapPoint[]) {
  let best = { km: Infinity, point: path[0], dir: 0 };
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
    const point = { x: a.x + t * dx, y: a.y + t * dy };
    const km = distanceKm(p, point);
    if (km < best.km) best = { km, point, dir: Math.atan2(dy, dx) };
  }
  return best;
}
