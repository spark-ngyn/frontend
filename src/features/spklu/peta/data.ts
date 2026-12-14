// Dummy map layers for "Peta potensi": demand hexagons (500 m), busy places and the
// "belum terlayani" area. Built from real coordinates and converted to world pixels
// (lib/geo.ts), so they sit on the right streets of the OpenStreetMap basemap.
import { EXISTING_STATIONS } from '../data/network';
import { REGION_DATA } from '../data/region-data';
import { PILOT_REGION_ID, getRegion, regionFrame } from '../data/regions';
import { at, distanceKm, kmToPx, pxToLngLat } from '../lib/geo';
import type { MapPoint } from '../types';

export type LayerKey =
  | 'demand'
  | 'poi'
  | 'existing'
  | 'unserved'
  | 'feeders'
  | 'candidates'
  | 'reach';

export interface LayerDef {
  key: LayerKey;
  label: string;
  hint: string;
}

export const LAYER_SECTIONS: { title: string; layers: LayerDef[] }[] = [
  {
    title: 'Permintaan',
    layers: [
      { key: 'demand', label: 'Pemilik mobil listrik', hint: 'Makin biru, makin banyak' },
      { key: 'poi', label: 'Tempat ramai', hint: 'Mal, kampus, kantor, hotel' }
    ]
  },
  {
    title: 'Pasokan',
    layers: [
      {
        key: 'existing',
        label: 'SPKLU yang sudah ada',
        hint: 'Seluruh Jawa, perkecil peta untuk melihat'
      },
      { key: 'unserved', label: 'Area belum terlayani', hint: 'Lebih dari 10 menit ke SPKLU' }
    ]
  },
  {
    title: 'Jaringan & analisis',
    layers: [
      { key: 'feeders', label: 'Jalur penyulang', hint: 'Warna = tingkat beban' },
      { key: 'candidates', label: 'Kandidat lokasi', hint: 'Titik usulan beserta skornya' },
      { key: 'reach', label: 'Jangkauan berkendara', hint: 'Area 5, 10, 15 menit' }
    ]
  }
];

export const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  demand: true,
  poi: true,
  existing: true,
  unserved: false,
  feeders: false,
  candidates: true,
  reach: false
};

export interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export function inBounds(p: MapPoint, b: Bounds) {
  return p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
}

// ---------------------------------------------------------------------------------------
// Demand hexagons: pointy-top honeycomb, 500 m across (flat side to flat side), so the
// tooltip's "per area 500 m" is literal.

const PITCH = kmToPx(0.5);
/** Hexagon circumradius in world px. */
export const HEX_R = PITCH / Math.sqrt(3);
const ROW = HEX_R * 1.5;
const rowShift = (row: number) => (Math.abs(row) % 2 === 1 ? PITCH / 2 : 0);

/** Demand level (1–5) in words. */
export const DEMAND_LABEL = ['', 'Sangat sedikit', 'Sedikit', 'Sedang', 'Padat', 'Sangat padat'];

export interface Hex {
  id: number;
  /** UP3 area id (data/regions.ts). */
  region: string;
  /** Hexagons in the same area (for "peringkat 3 dari 812"). */
  of: number;
  x: number;
  y: number;
  points: string;
  level: number;
  ev: number;
  prevLevel: number;
  prevEv: number;
  /** Nearest kelurahan / kawasan, for the tooltip and card. */
  area: string;
  /** 1 = most EV owners of all hexagons in the area this month. */
  rank: number;
}

/** UP3 Surabaya Barat on land: no sea, no Teluk Lamong port, no Margomulyo industrial corner. */
function pilotOnLand(lat: number, lng: number) {
  if (lng < 112.6 || lng > 112.735 || lat < -7.32 || lat > -7.215) return false;
  if (lat > -7.225 && lng > 112.655) return false;
  return !(lat > -7.235 && lng > 112.7);
}

interface Blob {
  at: MapPoint;
  /** Spread in km (east–west, north–south). */
  sx: number;
  sy: number;
  a: number;
}

const blob = (lat: number, lng: number, sx: number, sy: number, a: number): Blob => ({
  at: at(lat, lng),
  sx: kmToPx(sx),
  sy: kmToPx(sy),
  a
});

// Where EV owners live: dense estates in the middle and south-east, thin in the north-west.
const PILOT_BLOBS: Blob[] = [
  blob(-7.2875, 112.648, 1.4, 1, 0.95), // Citraland, G-Walk
  blob(-7.287, 112.672, 1.1, 0.9, 1), // Pakuwon, Lontar
  blob(-7.2815, 112.7, 1.6, 0.9, 0.95), // Darmo Permai, Kupang, Darmo Satelit
  blob(-7.293, 112.716, 0.9, 0.8, 0.7), // Ciputra World, Dukuh Pakis
  blob(-7.309, 112.69, 1.2, 0.8, 0.75), // Wiyung
  blob(-7.3021, 112.6811, 0.8, 0.6, 0.45), // Babatan
  blob(-7.301, 112.663, 0.9, 0.7, 0.45), // UNESA, Lidah Wetan
  blob(-7.2551, 112.674, 1.1, 0.8, 0.6), // Tandes
  blob(-7.2685, 112.701, 0.9, 0.7, 0.5), // Sukomanunggal
  blob(-7.2417, 112.6888, 0.7, 0.6, 0.25), // Asemrowo
  blob(-7.2339, 112.6153, 0.7, 0.6, 0.15) // Benowo
];

/** Outskirts (Pakal, Benowo, Lakarsantri) still have a few cars. */
const BASE = 0.08;

/**
 * Below this demand a hexagon is left out: rice fields, fish ponds, the toll corridor and
 * empty land have (almost) no registered EV owners, so the grid follows where people live
 * instead of filling a rectangle.
 */
const MIN_FIELD = 0.115;

/** Kelurahan / kawasan centres (real coordinates) used to name a hexagon. */
const PILOT_AREAS: [name: string, lat: number, lng: number][] = [
  ['Citraland', -7.2871, 112.6404],
  ['G-Walk Citraland', -7.2879, 112.6554],
  ['Lidah Kulon', -7.2997, 112.6555],
  ['Lidah Wetan', -7.302, 112.6685],
  ['Jl. Raya Lontar', -7.2842, 112.6696],
  ['Pakuwon Mall', -7.2891, 112.6756],
  ['Sambikerep', -7.2777, 112.6621],
  ['Made', -7.2695, 112.6452],
  ['Bringin', -7.2615, 112.6595],
  ['Beringin', -7.264, 112.6515],
  ['Tandes', -7.2551, 112.674],
  ['Manukan', -7.2492, 112.6612],
  ['Banjar Sugihan', -7.2445, 112.6685],
  ['Sememi', -7.2515, 112.6385],
  ['Benowo', -7.2339, 112.6153],
  ['Pakal', -7.2258, 112.6158],
  ['Kandangan', -7.2425, 112.6455],
  ['Asemrowo', -7.2417, 112.6888],
  ['Sukomanunggal', -7.2685, 112.701],
  ['Simomulyo', -7.2595, 112.7055],
  ['Darmo Permai', -7.2843, 112.6927],
  ['Darmo Satelit', -7.2839, 112.7008],
  ['Kupang Indah', -7.2789, 112.7055],
  ['Karangpoh', -7.268, 112.684],
  ['Pradah Kalikendal', -7.2905, 112.6895],
  ['Dukuh Pakis', -7.293, 112.6951],
  ['Ciputra World', -7.293, 112.7198],
  ['Wiyung', -7.311, 112.6895],
  ['Babatan', -7.3021, 112.6811],
  ['Jajar Tunggal', -7.3085, 112.703],
  ['Lakarsantri', -7.3053, 112.6468],
  ['Jeruk', -7.3045, 112.6595],
  ['Bangkingan', -7.3165, 112.6625],
  ['Sumur Welut', -7.318, 112.6475]
];
interface AreaPoint {
  name: string;
  at: MapPoint;
}

const areaPoints = (areas: [string, number, number][]): AreaPoint[] =>
  areas.map(([name, lat, lng]) => ({ name, at: at(lat, lng) }));

function nearestArea(p: MapPoint, points: AreaPoint[]) {
  let best = points[0];
  let bestD = Infinity;
  for (const a of points) {
    const d = (a.at.x - p.x) ** 2 + (a.at.y - p.y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return best.name;
}

/** Deterministic 0–1 noise so the grid is identical on server and client. */
function hash(n: number) {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function field(p: MapPoint, blobs: Blob[]) {
  let miss = 1 - BASE;
  for (const b of blobs) {
    const g = Math.exp(-(((p.x - b.at.x) / b.sx) ** 2 + ((p.y - b.at.y) / b.sy) ** 2) / 2);
    miss *= 1 - b.a * g;
  }
  return 1 - miss;
}

function hexPoints(cx: number, cy: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + HEX_R * Math.cos(a)).toFixed(1)},${(cy + HEX_R * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Cars per hexagon grow faster than the smooth demand value. */
const weight = (v: number) => v ** 1.6;

function level(v: number) {
  return Math.min(5, Math.max(1, Math.ceil(v * 5.6 - 0.4)));
}

interface HexSource {
  region: string;
  onLand: (lat: number, lng: number) => boolean;
  blobs: Blob[];
  areas: AreaPoint[];
  /**
   * All hexagons of the area add up to this many cars (this month). Pilot: Jawa Timur has
   * ±8.900 battery-electric cars (data/java.ts), Surabaya about 38%, its affluent west ±40% of that.
   */
  evTotal: number;
}

const SOURCES: HexSource[] = [
  {
    region: PILOT_REGION_ID,
    onLand: pilotOnLand,
    blobs: PILOT_BLOBS,
    areas: areaPoints(PILOT_AREAS),
    evTotal: getRegion(PILOT_REGION_ID).evTotal
  },
  ...REGION_DATA.map((r) => ({
    region: r.id,
    onLand: (lat: number, lng: number) =>
      lat <= r.box.north && lat >= r.box.south && lng >= r.box.west && lng <= r.box.east,
    blobs: r.blobs.map((b) => blob(b.lat, b.lng, b.sxKm, b.syKm, b.a)),
    areas: areaPoints(r.areas),
    evTotal: r.evTotal
  }))
];

/** Grid cell ("row,col") -> index in HEXES, for the hover hit-test. One lattice for all areas. */
const CELL = new Map<string, number>();

function buildHexes(): Hex[] {
  const hexes: Hex[] = [];
  for (const src of SOURCES) {
    const f = regionFrame(getRegion(src.region));
    const raw: { x: number; y: number; v: number; prev: number; key: string }[] = [];
    for (let r = Math.floor(f.y0 / ROW); r * ROW <= f.y1 + HEX_R; r++) {
      const y = r * ROW;
      for (
        let c = Math.floor((f.x0 - rowShift(r)) / PITCH);
        c * PITCH + rowShift(r) <= f.x1 + HEX_R;
        c++
      ) {
        const x = c * PITCH + rowShift(r);
        const [lng, lat] = pxToLngLat({ x, y });
        const smooth = field({ x, y }, src.blobs);
        if (!src.onLand(lat, lng) || smooth < MIN_FIELD) continue;
        const seed = r * 97 + c;
        const v = Math.min(1, Math.max(0, smooth + (hash(seed) - 0.5) * 0.1));
        // last month: 8–20% fewer cars registered
        raw.push({ x, y, v, prev: v * (0.8 + hash(seed + 0.5) * 0.12), key: `${r},${c}` });
      }
    }

    const k = src.evTotal / raw.reduce((s, h) => s + weight(h.v), 0);
    const area = raw.map((h) => {
      CELL.set(h.key, hexes.length);
      const hex: Hex = {
        id: hexes.length,
        region: src.region,
        of: raw.length,
        x: h.x,
        y: h.y,
        points: hexPoints(h.x, h.y),
        level: level(h.v),
        ev: Math.max(1, Math.round(weight(h.v) * k)),
        prevLevel: level(h.prev),
        prevEv: Math.max(1, Math.round(weight(h.prev) * k)),
        area: nearestArea(h, src.areas),
        rank: 0
      };
      hexes.push(hex);
      return hex;
    });
    area.toSorted((a, b) => b.ev - a.ev).forEach((h, i) => (h.rank = i + 1));
  }
  return hexes;
}

/** Demand hexagons of every area with detail data. */
export const HEXES = buildHexes();

export const hexesIn = (region: string) => HEXES.filter((h) => h.region === region);

/**
 * The hexagon under a world point, or null. The nearest lattice centre wins, which is
 * exactly the hexagon the point lies in, so there are no gaps or flicker at the borders.
 */
export function hexAt(p: MapPoint): Hex | null {
  const r0 = Math.round(p.y / ROW);
  let best: { r: number; c: number; d: number } | null = null;
  for (let r = r0 - 1; r <= r0 + 1; r++) {
    const c0 = Math.round((p.x - rowShift(Math.abs(r))) / PITCH);
    for (let c = c0 - 1; c <= c0 + 1; c++) {
      const d = (p.x - (c * PITCH + rowShift(Math.abs(r)))) ** 2 + (p.y - r * ROW) ** 2;
      if (!best || d < best.d) best = { r, c, d };
    }
  }
  const i = best ? CELL.get(`${best.r},${best.c}`) : undefined;
  return i === undefined ? null : HEXES[i];
}

// ---------------------------------------------------------------------------------------
// Busy places (Tempat ramai)

export type PoiKind = 'mal' | 'kampus' | 'kantor' | 'hotel';

export interface Poi {
  id: string;
  region: string;
  name: string;
  kind: PoiKind;
  position: MapPoint;
  /** An SPKLU pin sits on the same spot: draw the icon beside it, not under it. */
  besideStation: boolean;
}

export const POI_KIND_LABEL: Record<PoiKind, string> = {
  mal: 'Mal',
  kampus: 'Kampus',
  kantor: 'Kantor',
  hotel: 'Hotel'
};

const poi = (
  id: string,
  name: string,
  kind: PoiKind,
  lat: number,
  lng: number,
  region = PILOT_REGION_ID
): Poi => {
  const position = at(lat, lng);
  const besideStation = EXISTING_STATIONS.some((s) => distanceKm(s.position, position) < 0.3);
  return { id, region, name, kind, position, besideStation };
};

const PILOT_POIS: Poi[] = [
  poi('pakuwon-mall', 'Pakuwon Mall', 'mal', -7.28906, 112.67561),
  poi('ciputra-world', 'Ciputra World', 'mal', -7.293, 112.7198),
  poi('g-walk', 'G-Walk Citraland', 'mal', -7.2879, 112.6554),
  poi('unesa', 'Kampus UNESA Lidah', 'kampus', -7.302, 112.6685),
  poi('uc', 'Universitas Ciputra', 'kampus', -7.2858, 112.632),
  poi('darmo-hotel', 'Hotel Darmo Satelit', 'hotel', -7.2839, 112.7008),
  poi('sukomanunggal', 'Hotel Sukomanunggal', 'hotel', -7.2685, 112.701),
  poi('tandes', 'Perkantoran Tandes', 'kantor', -7.2551, 112.674),
  poi('wiyung', 'Perkantoran Wiyung', 'kantor', -7.311, 112.6895),
  poi('dukuh-pakis', 'Perkantoran Dukuh Pakis', 'kantor', -7.293, 112.6951)
];

// ---------------------------------------------------------------------------------------
// "Belum terlayani": more than 10 minutes' drive to the nearest SPKLU. The north-west
// (Pakal, Benowo, Sambikerep Barat), beyond the 10-minute reach of Citraland and Tandes.

export const POIS: Poi[] = [
  ...PILOT_POIS,
  ...REGION_DATA.flatMap((r) =>
    r.pois.map((p) => poi(`${r.id}-${p.id}`, p.name, p.kind, p.lat, p.lng, r.id))
  )
];

const PILOT_UNSERVED: [lat: number, lng: number][] = [
  [-7.219, 112.603],
  [-7.218, 112.63],
  [-7.222, 112.65],
  [-7.236, 112.661],
  [-7.249, 112.651],
  [-7.262, 112.636],
  [-7.274, 112.62],
  [-7.283, 112.607],
  [-7.27, 112.601],
  [-7.245, 112.6]
];

const mid = (a: MapPoint, b: MapPoint) => `${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;

/** Closed, smoothed path: each vertex becomes the control point between edge midpoints. */
function smoothPath(points: MapPoint[]) {
  const n = points.length;
  let d = `M${mid(points[n - 1], points[0])}`;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    d += `Q${p.x} ${p.y} ${mid(p, points[(i + 1) % n])}`;
  }
  return `${d}Z`;
}

const outline = (points: [number, number][]) =>
  smoothPath(points.map(([lat, lng]) => at(lat, lng)));

/** Per area: the "belum terlayani" outline and its label point. */
export const UNSERVED: { region: string; path: string; labelAt: MapPoint }[] = [
  // Pilot label sits inside the area and clear of the Benowo and Tol Benowo pins.
  { region: PILOT_REGION_ID, path: outline(PILOT_UNSERVED), labelAt: at(-7.258, 112.624) },
  ...REGION_DATA.map((r) => ({
    region: r.id,
    path: outline(r.unserved.outline),
    labelAt: at(r.unserved.labelAt[0], r.unserved.labelAt[1])
  }))
];

/**
 * Drive-time rings (5, 10, 15 min) as straight-line radii: ±14 km/h door to door in
 * Surabaya traffic, so 10 minutes ≈ 2,4 km.
 */
export const REACH_RINGS = [5, 10, 15].map((minutes) => ({
  minutes,
  r: kmToPx((minutes / 60) * 14.4)
}));
