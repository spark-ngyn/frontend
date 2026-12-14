// UP3 areas with detail data (candidates, feeders, 500 m demand grid). The pilot, UP3 Surabaya
// Barat, keeps its hand-made data in the other files; the rest come from data/region-data.ts.
// Every area lives in the same world-pixel space (lib/geo.ts), so layers can be drawn together
// and screens only filter by area.
import { at } from '../lib/geo';
import type { MapPoint } from '../types';
import type { ProvinceId } from './java';
import { REGION_DATA } from './region-data';

export interface Region {
  id: string;
  unit: string;
  province: ProvinceId;
  box: { north: number; south: number; west: number; east: number };
  center: [lat: number, lng: number];
  /** Battery-electric cars living in the box (estimate). */
  evTotal: number;
  /** First spot the simulator opens on. */
  defaultSite: { lat: number; lng: number; label: string };
}

export const PILOT_REGION_ID = 'sby-barat';

const PILOT: Region = {
  id: PILOT_REGION_ID,
  unit: 'UP3 Surabaya Barat',
  province: 'jatim',
  box: { north: -7.212, south: -7.322, west: 112.6, east: 112.7355 },
  center: [-7.268, 112.6675],
  evTotal: 1380,
  defaultSite: { lat: -7.3115, lng: 112.664, label: 'Jl. Raya Menganti, Lidah Wetan' }
};

export const REGIONS: Region[] = [
  PILOT,
  ...REGION_DATA.map(({ id, unit, province, box, center, evTotal, defaultSite }) => ({
    id,
    unit,
    province,
    box,
    center,
    evTotal,
    defaultSite
  }))
];

const BY_ID = new Map(REGIONS.map((r) => [r.id, r]));

export function getRegion(id: string): Region {
  return BY_ID.get(id) ?? PILOT;
}

export function regionByUnit(unit: string): Region | undefined {
  return REGIONS.find((r) => r.unit === unit);
}

export interface Frame {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The area's box in world pixels. */
export function regionFrame(r: Region): Frame {
  const nw = at(r.box.north, r.box.west);
  const se = at(r.box.south, r.box.east);
  return { x0: nw.x, y0: nw.y, x1: se.x, y1: se.y };
}

/** The area whose box holds this point, if any. */
export function regionAt(p: MapPoint): Region | null {
  for (const r of REGIONS) {
    const f = regionFrame(r);
    if (p.x >= f.x0 && p.x <= f.x1 && p.y >= f.y0 && p.y <= f.y1) return r;
  }
  return null;
}

/** Whole area in view: the pilot opens at scale 0.66 for its 1200 px wide box. */
export function regionView(r: Region) {
  const f = regionFrame(r);
  return { center: at(r.center[0], r.center[1]), zoom: (0.66 * 1200) / (f.x1 - f.x0) };
}

/** 'UP3 Surabaya Barat' → 'Surabaya Barat'. */
export const shortUnit = (r: Region) => r.unit.replace(/^UP3 /, '');
