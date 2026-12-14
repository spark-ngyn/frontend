// Digital-twin model for the location simulator. Pure functions over the dummy network data:
// position + machine mix + assumptions in, indicators / feeder load / payback out.
// Constants are calibrated so the default scenario (Jl. Menganti, Lidah Wetan, 4 DC + 1 AC)
// lands on the Figma numbers: score 78, Penyulang Lidah 42% → 51%, moderat 3,6 tahun.
import { CANDIDATES } from '../data/candidates';
import { EXISTING_STATIONS, FEEDERS, SAFE_LOAD_PCT, feederStatus } from '../data/network';
import { carsPerUnit, getProvince } from '../data/java';
import { REGION_DATA } from '../data/region-data';
import { PILOT_REGION_ID, getRegion, regionAt, regionFrame } from '../data/regions';
import { at, distanceKm } from '../lib/geo';
import { recommend } from '../lib/scoring';
import type {
  ExistingStation,
  Feeder,
  GridStatus,
  InvestIndicators,
  MapPoint,
  MarketIndicators,
  Recommendation,
  Weights
} from '../types';

export type StationType = 'center' | 'standar' | 'ac';
export type PaybackCase = 'optimis' | 'moderat' | 'pesimis';

export interface Scenario {
  /** false after the user removes the station from the map; placing a card brings it back. */
  placed: boolean;
  type: StationType;
  position: MapPoint;
  dc: number;
  ac: number;
  /** Rupiah margin per kWh sold. */
  marginRp: number;
  /** Manual investment in billions; null = estimated from machines, land and grid distance. */
  investOverride: number | null;
}

export const DC_KW = 50;
export const AC_KW = 22;
export const LIMITS = { dc: { min: 0, max: 8 }, ac: { min: 0, max: 6 } } as const;
export const MARGIN_RANGE = { min: 500, max: 2000, step: 50 } as const;
export const INVEST_RANGE = { min: 0.5, max: 6, step: 0.1 } as const;

export const STATION_TYPES: Record<
  StationType,
  { label: string; dc: number; ac: number; icon: 'building' | 'zap' | 'plug' }
> = {
  center: { label: 'SPKLU Center', dc: 4, ac: 2, icon: 'building' },
  standar: { label: 'SPKLU Standar', dc: 2, ac: 0, icon: 'zap' },
  ac: { label: 'SPKLU AC', dc: 0, ac: 2, icon: 'plug' }
};
export const STATION_TYPE_KEYS = Object.keys(STATION_TYPES) as StationType[];

/** Where a station may stand: the UP3 area's box, minus a thin margin. */
const EDGE = 30;

export interface PlaceBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export function placeBounds(region: string): PlaceBounds {
  const f = regionFrame(getRegion(region));
  return { minX: f.x0 + EDGE, maxX: f.x1 - EDGE, minY: f.y0 + EDGE, maxY: f.y1 - EDGE };
}

/**
 * Default "skenario awal" per area: SPKLU Center, 4 DC + 1 AC, on the area's opening spot
 * (pilot: Jl. Menganti, Lidah Wetan).
 */
export function defaultScenario(region: string): Scenario {
  const { defaultSite } = getRegion(region);
  return {
    placed: true,
    type: 'center',
    position: at(defaultSite.lat, defaultSite.lng),
    dc: 4,
    ac: 1,
    marginRp: 1000,
    investOverride: null
  };
}

export function scenarioFromCandidate(id: string): Scenario | null {
  const c = CANDIDATES.find((x) => x.id === id);
  if (!c) return null;
  const dc = Math.min(LIMITS.dc.max, c.plan.dc);
  const ac = Math.min(LIMITS.ac.max, c.plan.ac);
  return {
    placed: true,
    type: dc + ac >= 5 ? 'center' : dc >= ac ? 'standar' : 'ac',
    position: clampToBounds(c.position, placeBounds(c.region)),
    dc,
    ac,
    marginRp: 1000,
    investOverride: null
  };
}

// ---------- geometry ----------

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

export function clampToBounds(p: MapPoint, b: PlaceBounds): MapPoint {
  return {
    x: Math.min(b.maxX, Math.max(b.minX, p.x)),
    y: Math.min(b.maxY, Math.max(b.minY, p.y))
  };
}

export interface Road {
  name: string;
  /** Typical driving speed along the road. */
  kmh: number;
  path: MapPoint[];
  /** Toll roads: only enter or leave at these gates. */
  gates?: MapPoint[];
}

// Main roads as a few real points each. Not drawn (the basemap shows them); used for
// "distance to main road", place labels and drive-time isochrones.
const PILOT_ROADS: Road[] = [
  {
    name: 'Jl. Mayjen Sungkono',
    kmh: 28,
    path: [at(-7.2905, 112.714), at(-7.2895, 112.696)]
  },
  {
    name: 'Jl. HR Muhammad',
    kmh: 28,
    path: [at(-7.287, 112.7), at(-7.2885, 112.68)]
  },
  {
    name: 'Jl. Raya Lontar',
    kmh: 26,
    path: [at(-7.2885, 112.68), at(-7.28906, 112.67561), at(-7.2842, 112.6696)]
  },
  {
    name: 'JLLB',
    kmh: 34,
    path: [at(-7.24, 112.63), at(-7.27, 112.63), at(-7.3, 112.63)]
  },
  {
    name: 'Jl. Raya Menganti',
    kmh: 28,
    path: [at(-7.3115, 112.69), at(-7.3118, 112.67), at(-7.312, 112.65)]
  },
  {
    name: 'Tol Surabaya–Gresik',
    kmh: 60,
    path: [at(-7.24, 112.62), at(-7.245, 112.69)],
    gates: [at(-7.2405, 112.638), at(-7.245, 112.69)]
  }
];

const PILOT_LOCALITIES: { name: string; at: MapPoint }[] = [
  { name: 'Pakal', at: at(-7.2258, 112.6158) },
  { name: 'Benowo', at: at(-7.2339, 112.6153) },
  { name: 'Sambikerep', at: at(-7.2777, 112.6621) },
  { name: 'Tandes', at: at(-7.2551, 112.674) },
  { name: 'Asemrowo', at: at(-7.2417, 112.6888) },
  { name: 'Sukomanunggal', at: at(-7.2685, 112.701) },
  { name: 'Dukuh Pakis', at: at(-7.293, 112.6951) },
  { name: 'Darmo Permai', at: at(-7.2843, 112.6927) },
  { name: 'Kupang Indah', at: at(-7.2789, 112.7055) },
  { name: 'Wiyung', at: at(-7.311, 112.6895) },
  { name: 'Babatan', at: at(-7.3021, 112.6811) },
  { name: 'Lakarsantri', at: at(-7.3053, 112.6468) },
  { name: 'Lidah Wetan', at: at(-7.302, 112.6685) },
  { name: 'Lidah Kulon', at: at(-7.2997, 112.6555) },
  { name: 'Citraland', at: at(-7.2871, 112.6404) },
  { name: 'Lontar', at: at(-7.2842, 112.6696) }
];

const latLng = ([lat, lng]: [number, number]) => at(lat, lng);

export const ROADS: Road[] = [
  ...PILOT_ROADS,
  ...REGION_DATA.flatMap((r) =>
    r.roads.map((road) => ({
      name: road.name,
      kmh: road.kmh,
      path: road.path.map(latLng),
      gates: road.gates?.map(latLng)
    }))
  )
];

const LOCALITIES = [
  ...PILOT_LOCALITIES,
  ...REGION_DATA.flatMap((r) => r.areas.map(([name, lat, lng]) => ({ name, at: at(lat, lng) })))
];

/** Within this distance a site counts as "on" the road (label and full access score). */
const ON_ROAD_M = 250;

export function placeOf(p: MapPoint) {
  const locality = LOCALITIES.reduce((a, b) =>
    distanceKm(p, b.at) < distanceKm(p, a.at) ? b : a
  ).name;
  let road = { name: '', km: Infinity };
  for (const r of ROADS) {
    if (r.gates) continue; // a toll road gives no direct access
    const { km } = nearestOnPolyline(p, r.path);
    if (km < road.km) road = { name: r.name, km };
  }
  const roadMeters = road.km * 1000;
  return {
    locality,
    roadMeters,
    label: roadMeters <= ON_ROAD_M ? `${road.name}, ${locality}` : `Kawasan ${locality}`
  };
}

export function nearestFeeder(p: MapPoint) {
  let best: { feeder: Feeder; km: number; point: MapPoint } | null = null;
  for (const f of FEEDERS) {
    const r = nearestOnPolyline(p, f.path);
    if (!best || r.km < best.km) best = { feeder: f, km: r.km, point: r.point };
  }
  const b = best!;
  return { feeder: b.feeder, point: b.point, meters: b.km * 1000 };
}

export function nearestCandidateId(p: MapPoint) {
  return CANDIDATES.filter((c) => !c.existing).reduce((a, b) =>
    distanceKm(p, b.position) < distanceKm(p, a.position) ? b : a
  ).id;
}

/** "±350 m" rounded to 50 m (10 m under 100 m). */
export function formatMeters(m: number) {
  if (m >= 1000) return `±${(Math.round(m / 100) / 10).toLocaleString('id-ID')} km`;
  return `±${m < 100 ? Math.max(10, Math.round(m / 10) * 10) : Math.round(m / 50) * 50} m`;
}

// ---------- plan ----------

export function landNeed(dc: number, ac: number) {
  const bays = 2 * dc + ac;
  const motorPads = dc + ac >= 5 ? 1 : 0;
  return { bays, motorPads, m2: 40 + 40 * bays + 25 * motorPads };
}

export function installedKw(dc: number, ac: number) {
  return dc * DC_KW + ac * AC_KW;
}

export function opexMillion(dc: number, ac: number) {
  return 60 + 26 * dc + 16 * ac;
}

export function estimateInvestBillion(dc: number, ac: number, gridMeters: number) {
  return 0.46 + 0.45 * dc + 0.15 * ac + gridMeters * 0.00025;
}

export function ratioHint(dc: number, ac: number): { ok: boolean; text: string } {
  if (dc + ac === 0) return { ok: false, text: 'Belum ada mesin' };
  if (ac === 0) return { ok: false, text: 'Tanpa AC, tambah 1 untuk mobil yang parkir lama' };
  if (dc === 0) return { ok: false, text: 'Tanpa DC, pengisian lambat untuk pelintas' };
  const g = gcd(dc, ac);
  const ratio = `${dc / g}:${ac / g}`;
  const r = dc / ac;
  if (r >= 3 && r <= 5) return { ok: true, text: `Rasio DC:AC ${ratio}, sesuai pedoman` };
  return {
    ok: false,
    text: `Rasio DC:AC ${ratio}, pedoman ±4:1 (${r < 3 ? 'tambah DC' : 'tambah AC'})`
  };
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// ---------- simulation ----------

const clamp15 = (v: number) => Math.min(5, Math.max(1, v));
/** Demand falls off with distance to the surveyed EV owners (Gaussian width). */
const EV_SIGMA_KM = 1.2;
/** Catchments overlap when an existing SPKLU is closer than this. */
const OVERLAP_REACH_KM = 2.3;
/** Queues at existing SPKLU count as unmet demand within roughly this distance. */
const QUEUE_SIGMA_KM = 2.5;
/** Distance to a main road at which the access score bottoms out. */
const ACCESS_RAMP_M = 1500;
/** Feeder extension (JTM) up to this length is routine; beyond it the grid score drops. */
const GRID_FREE_M = 1200;
/** Draws the SPKLU's peak plus its transformer reservation on the feeder (calibrated). */
const PEAK_FACTOR = 2.92;
const CAPTURE_KW = 345;
// Candidate EV counts were rescaled ×0.55 to real ownership (Dec 2026); kWh per car rose to
// match, so the simulated demand stays where it was calibrated.
const KWH_PER_EV = 12.38;

/**
 * Candidate EV counts grow with each area's car total, so the demand model (calibrated on the
 * pilot) gets them back on the pilot's scale, times how busy public chargers are in that
 * province (cars per SPKLU unit, data/java.ts): Jabodetabek chargers serve 3–4× more cars.
 */
function marketDepth(p: MapPoint) {
  const pilot = getRegion(PILOT_REGION_ID);
  const area = regionAt(p) ?? pilot;
  const busy = carsPerUnit(getProvince(area.province)) / carsPerUnit(getProvince(pilot.province));
  return (pilot.evTotal / area.evTotal) * Math.min(2, Math.sqrt(busy));
}

/** Distance-weighted candidate EV counts → cars within 10 minutes (calibrated on the pilot). */
const EV_DISPLAY_FACTOR = 1.6;
const CASE_FACTOR: Record<PaybackCase, number> = { optimis: 1.3, moderat: 1, pesimis: 0.65 };
/**
 * Highest share of the day the chargers can be busy, per case. Each case has its own ceiling:
 * with one shared cap, a busy site hit it in all three cases and they showed the same numbers.
 */
const UTIL_CAP: Record<PaybackCase, number> = { optimis: 0.6, moderat: 0.5, pesimis: 0.4 };
export const PAYBACK_CASES: PaybackCase[] = ['optimis', 'moderat', 'pesimis'];
export const CASE_LABEL: Record<PaybackCase, string> = {
  optimis: 'Optimis',
  moderat: 'Moderat',
  pesimis: 'Pesimis'
};
/** Opening date used to turn payback years into a calendar hint. */
const OPEN_YEAR = 2027;

function weighted<K extends string>(values: Record<K, number>, weights: Record<K, number>) {
  const keys = Object.keys(weights) as K[];
  const total = keys.reduce((s, k) => s + weights[k], 0) || 1;
  return keys.reduce((s, k) => s + (values[k] / 5) * 100 * weights[k], 0) / total;
}

export interface PaybackResult {
  years: number;
  kwhPerDay: number;
  netMonthlyMillion: number;
}

export interface SimResult {
  market: MarketIndicators;
  invest: InvestIndicators;
  marketScore: number;
  investScore: number;
  score: number;
  recommendation: Recommendation;
  feeder: {
    id: string;
    name: string;
    substation: string;
    point: MapPoint;
    meters: number;
    loadNow: number;
    loadAdded: number;
    loadAfter: number;
    headroomAfterMw: number;
    status: GridStatus;
  };
  installedKw: number;
  machines: number;
  investBillion: number;
  opexMillion: number;
  payback: Record<PaybackCase, PaybackResult>;
  evReach: number;
  overlap: { pct: number; station: ExistingStation | null };
  land: ReturnType<typeof landNeed>;
  place: ReturnType<typeof placeOf>;
  nearestCandidateId: string;
}

export function simulate(s: Scenario, weights: Weights): SimResult {
  const p = s.position;
  const place = placeOf(p);
  const near = nearestFeeder(p);
  const kw = installedKw(s.dc, s.ac);
  const machines = s.dc + s.ac;
  const land = landNeed(s.dc, s.ac);

  // Demand: EV owners around the site, distance-weighted from the candidate survey
  const evNearby = CANDIDATES.reduce(
    (sum, c) => sum + c.evWithin10Min * Math.exp(-((distanceKm(p, c.position) / EV_SIGMA_KM) ** 2)),
    0
  );
  const evRaw = evNearby * marketDepth(p);

  // Competition: overlap with existing SPKLU catchments; busy stations leave demand unmet
  let competition = 0;
  let overlap = { pct: 0, station: null as ExistingStation | null };
  let queueSignal = 0;
  for (const e of EXISTING_STATIONS) {
    const d = distanceKm(p, e.position);
    const frac = d < OVERLAP_REACH_KM ? (1 - d / OVERLAP_REACH_KM) ** 2 : 0;
    competition += frac * (e.utilization === 'padat' ? 0.45 : 1);
    if (frac * 100 > overlap.pct) overlap = { pct: frac * 100, station: e };
    queueSignal += (e.queuePct / 100) * Math.exp(-((d / QUEUE_SIGMA_KM) ** 2));
  }
  competition = Math.min(0.9, competition);

  const access = clamp15(5 - 3 * Math.min(1, place.roadMeters / ACCESS_RAMP_M));
  const market: MarketIndicators = {
    demand: clamp15(1 + 4 * (1 - Math.exp(-evRaw / 495))),
    gap: clamp15(5 - 4.4 * competition),
    access,
    queue: clamp15(1 + 4 * Math.min(1, queueSignal * 2.2))
  };

  // Sales: demand captured by the installed chargers, capped by what they can deliver
  const potential = evRaw * KWH_PER_EV * (1 - 0.6 * competition);
  const capture = 1 - Math.exp(-(s.dc * DC_KW + s.ac * AC_KW * 0.5) / CAPTURE_KW);
  const investBillion = s.investOverride ?? estimateInvestBillion(s.dc, s.ac, near.meters);
  const opex = opexMillion(s.dc, s.ac);
  const payback = Object.fromEntries(
    PAYBACK_CASES.map((k) => {
      const kwhPerDay = Math.min(kw * 24 * UTIL_CAP[k], potential * capture * CASE_FACTOR[k]);
      const netYear = (kwhPerDay * 365 * s.marginRp) / 1e6 - opex;
      return [
        k,
        {
          kwhPerDay,
          netMonthlyMillion: netYear / 12,
          years: netYear > 0 ? Math.min(99, (investBillion * 1000) / netYear) : Infinity
        }
      ];
    })
  ) as Record<PaybackCase, PaybackResult>;

  // Grid: nearest feeder after the new load (incl. reservation)
  const f = near.feeder;
  const loadAdded = ((kw * PEAK_FACTOR) / (f.capacityMw * 1000)) * 100;
  const loadAfter = f.loadPct + loadAdded;
  const headroomAfterMw = Math.max(0, ((SAFE_LOAD_PCT - loadAfter) / 100) * f.capacityMw);

  const moderat = payback.moderat.years;
  const invest: InvestIndicators = {
    economics: Number.isFinite(moderat) ? clamp15(5 - (moderat - 2.4) * 0.8) : 1,
    grid: clamp15(
      5 - Math.max(0, loadAfter - 45) / 8 - Math.max(0, near.meters - GRID_FREE_M) / 700
    ),
    land: clamp15(4 - (land.m2 - 150) / 260 - (machines === 0 ? 2 : 0)),
    partner: 2.2
  };

  const marketScore = Math.round(weighted(market, weights.market));
  const investScore = machines === 0 ? 0 : Math.round(weighted(invest, weights.invest));

  return {
    market,
    invest,
    marketScore,
    investScore,
    score: Math.round((marketScore + investScore) / 2),
    recommendation: recommend(marketScore, investScore),
    feeder: {
      id: f.id,
      name: f.name,
      substation: f.substation,
      point: near.point,
      meters: near.meters,
      loadNow: f.loadPct,
      loadAdded,
      loadAfter,
      headroomAfterMw,
      status: feederStatus(loadAfter)
    },
    installedKw: kw,
    machines,
    investBillion,
    opexMillion: opex,
    payback,
    evReach: Math.round((evNearby * EV_DISPLAY_FACTOR) / 10) * 10,
    overlap,
    land,
    place,
    nearestCandidateId: nearestCandidateId(p)
  };
}

export const VERDICT: Record<Recommendation, string> = {
  invest: 'Layak dibangun PLN',
  partnership: 'Cocok bersama mitra',
  optimize: 'Tingkatkan SPKLU yang ada',
  explore: 'Pantau dulu, data belum kuat'
};

export const FEEDER_VERDICT: Record<GridStatus, string> = {
  ok: 'Tetap aman',
  warn: 'Mendekati batas',
  critical: 'Melebihi batas'
};

/** "pertengahan 2030" for a payback that ends mid-2030. */
export function paybackDate(years: number) {
  if (!Number.isFinite(years) || years >= 99) return null;
  const t = OPEN_YEAR + years;
  const year = Math.floor(t);
  const frac = t - year;
  return `${frac < 0.34 ? 'awal' : frac < 0.67 ? 'pertengahan' : 'akhir'} ${year}`;
}

export function sameScenario(a: Scenario, b: Scenario) {
  return (
    a.placed === b.placed &&
    a.type === b.type &&
    Math.round(a.position.x) === Math.round(b.position.x) &&
    Math.round(a.position.y) === Math.round(b.position.y) &&
    a.dc === b.dc &&
    a.ac === b.ac &&
    a.marginRp === b.marginRp &&
    a.investOverride === b.investOverride
  );
}
