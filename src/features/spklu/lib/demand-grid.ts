// Demand hexagons: each area's EV total spread over a 500 m honeycomb, denser near the places
// where owners live (the region's demand centers). An estimate, not a registration count.
import type { RegionRow } from '../api/types';
import type { Locality, MapPoint, Region } from '../types';
import { at, distanceKm, kmToPx, pxToLngLat } from './geo';
import { regionFrame } from './region';

// Pointy-top, 500 m across (flat side to flat side)
const PITCH = kmToPx(0.5);
/** Hexagon circumradius in world px. */
export const HEX_R = PITCH / Math.sqrt(3);
const ROW = HEX_R * 1.5;
const rowShift = (row: number) => (Math.abs(row) % 2 === 1 ? PITCH / 2 : 0);

/** Demand everywhere in an area: the outskirts still have a few cars. */
const BASE = 0.08;
/**
 * Below this demand a hexagon is left out: rice fields, fish ponds and empty land have (almost)
 * no EV owners, so the grid follows where people live instead of filling a rectangle.
 */
const MIN_DEMAND = 0.115;
/** Cars per hexagon grow faster than the smooth demand value. */
const EV_POWER = 1.6;

export interface Hex {
  /** Index in SparkData.hexes. */
  id: number;
  region: string;
  /** Hexagons in the same area (for "peringkat 3 dari 812"). */
  of: number;
  x: number;
  y: number;
  points: string;
  /** Demand level, 1–5. */
  level: number;
  ev: number;
  prevLevel: number;
  prevEv: number;
  /** Nearest kelurahan / kawasan, for the tooltip and card. */
  area: string;
  /** 1 = most EV owners of all hexagons in the area this month. */
  rank: number;
}

export interface DemandGrid {
  hexes: Hex[];
  /** Grid cell ("row,col") → index in hexes, for the hover hit-test. */
  cells: Map<string, number>;
}

export function nearestLocality(p: MapPoint, localities: Locality[]) {
  return localities.reduce((a, b) => (distanceKm(p, b.at) < distanceKm(p, a.at) ? b : a)).name;
}

function hexPoints(cx: number, cy: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + HEX_R * Math.cos(a)).toFixed(1)},${(cy + HEX_R * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

const levelOf = (demand: number) => Math.min(5, Math.max(1, Math.ceil(demand * 5.6 - 0.4)));

const inBox = (lat: number, lng: number, b: Region['box']) =>
  lat <= b.north && lat >= b.south && lng >= b.west && lng <= b.east;

/** 0–1 demand at a point: the combined pull of the area's Gaussian demand centers. */
function demandField(centers: RegionRow['demand_centers']) {
  const spots = centers.map((c) => ({
    ...at(c.lat, c.lng),
    sx: kmToPx(c.sx_km),
    sy: kmToPx(c.sy_km),
    weight: c.weight
  }));
  return (p: MapPoint) => {
    let miss = 1 - BASE;
    for (const s of spots) {
      const g = Math.exp(-(((p.x - s.x) / s.sx) ** 2 + ((p.y - s.y) / s.sy) ** 2) / 2);
      miss *= 1 - s.weight * g;
    }
    return 1 - miss;
  };
}

interface GridArea {
  region: Region;
  centers: RegionRow['demand_centers'];
  emptyZones: Region['box'][];
  localities: Locality[];
}

/** @param prevRatio last month's EV total ÷ this month's, applied evenly to every hexagon. */
export function buildDemandGrid(areas: GridArea[], prevRatio: number): DemandGrid {
  const hexes: Hex[] = [];
  const cells = new Map<string, number>();

  for (const { region, centers, emptyZones, localities } of areas) {
    const demandAt = demandField(centers);
    const f = regionFrame(region);
    const spots: { x: number; y: number; demand: number; key: string }[] = [];
    for (let r = Math.floor(f.y0 / ROW); r * ROW <= f.y1 + HEX_R; r++) {
      const y = r * ROW;
      const shift = rowShift(r);
      for (let c = Math.floor((f.x0 - shift) / PITCH); c * PITCH + shift <= f.x1 + HEX_R; c++) {
        const x = c * PITCH + shift;
        const [lng, lat] = pxToLngLat({ x, y });
        const demand = demandAt({ x, y });
        if (demand < MIN_DEMAND || !inBox(lat, lng, region.box)) continue;
        if (emptyZones.some((zone) => inBox(lat, lng, zone))) continue;
        spots.push({ x, y, demand, key: `${r},${c}` });
      }
    }

    const carsPerWeight = region.evTotal / spots.reduce((sum, s) => sum + s.demand ** EV_POWER, 0);
    const areaHexes = spots.map((s): Hex => {
      const ev = s.demand ** EV_POWER * carsPerWeight;
      const id = hexes.length;
      cells.set(s.key, id);
      const hex = {
        id,
        region: region.id,
        of: spots.length,
        x: s.x,
        y: s.y,
        points: hexPoints(s.x, s.y),
        level: levelOf(s.demand),
        ev: Math.max(1, Math.round(ev)),
        prevLevel: levelOf(s.demand * prevRatio ** (1 / EV_POWER)),
        prevEv: Math.max(1, Math.round(ev * prevRatio)),
        area: nearestLocality(s, localities),
        rank: 0
      };
      hexes.push(hex);
      return hex;
    });
    areaHexes.toSorted((a, b) => b.ev - a.ev).forEach((h, i) => (h.rank = i + 1));
  }
  return { hexes, cells };
}

/**
 * The hexagon under a world point, or null. The nearest lattice centre wins, which is
 * exactly the hexagon the point lies in, so there are no gaps or flicker at the borders.
 */
export function hexAt(grid: DemandGrid, p: MapPoint): Hex | null {
  const r0 = Math.round(p.y / ROW);
  let best = { key: '', d: Infinity };
  for (let r = r0 - 1; r <= r0 + 1; r++) {
    const c0 = Math.round((p.x - rowShift(r)) / PITCH);
    for (let c = c0 - 1; c <= c0 + 1; c++) {
      const d = (p.x - (c * PITCH + rowShift(r))) ** 2 + (p.y - r * ROW) ** 2;
      if (d < best.d) best = { key: `${r},${c}`, d };
    }
  }
  const i = grid.cells.get(best.key);
  return i === undefined ? null : grid.hexes[i];
}
