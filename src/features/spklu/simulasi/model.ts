// Digital-twin model for the location simulator. Pure functions over the dataset:
// position + machine mix + assumptions in, indicators / feeder load / payback out.
// Every figure is an estimate for comparing sites, not a metered or tendered number.
import { carsPerUnit, getCandidate, type SparkData } from '../lib/dataset';
import { nearestLocality } from '../lib/demand-grid';
import { at, distanceKm, nearestOnPolyline } from '../lib/geo';
import { SAFE_LOAD_PCT, feederStatus } from '../lib/grid';
import { regionAt, regionFrame, type Bounds } from '../lib/region';
import { recommend } from '../lib/scoring';
import type {
  ExistingStation,
  Feeder,
  GridStatus,
  InvestIndicators,
  MapPoint,
  MarketIndicators,
  Recommendation,
  Region,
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

export function placeBounds(region: Region): Bounds {
  const f = regionFrame(region);
  return { x0: f.x0 + EDGE, x1: f.x1 - EDGE, y0: f.y0 + EDGE, y1: f.y1 - EDGE };
}

/** Default "skenario awal" per area: SPKLU Center, 4 DC + 1 AC, on the area's opening spot. */
export function defaultScenario({ defaultSite }: Region): Scenario {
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

export function scenarioFromCandidate(data: SparkData, id: string): Scenario | null {
  const c = getCandidate(data, id);
  const region = data.regions.find((r) => r.id === c?.region);
  if (!c || !region) return null;
  const dc = Math.min(LIMITS.dc.max, c.plan.dc);
  const ac = Math.min(LIMITS.ac.max, c.plan.ac);
  return {
    placed: true,
    type: dc + ac >= 5 ? 'center' : dc >= ac ? 'standar' : 'ac',
    position: clampToBounds(c.position, placeBounds(region)),
    dc,
    ac,
    marginRp: 1000,
    investOverride: null
  };
}

// ---------- geometry ----------

export function clampToBounds(p: MapPoint, b: Bounds): MapPoint {
  return {
    x: Math.min(b.x1, Math.max(b.x0, p.x)),
    y: Math.min(b.y1, Math.max(b.y0, p.y))
  };
}

/** Within this distance a site counts as "on" the road (label and full access score). */
const ON_ROAD_M = 250;

export function placeOf(data: SparkData, p: MapPoint) {
  const locality = nearestLocality(p, data.localities);
  let road = { name: '', km: Infinity };
  for (const r of data.roads) {
    if (r.gates.length > 0) continue; // a toll road gives no direct access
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

export function nearestFeeder(data: SparkData, p: MapPoint) {
  let best: { feeder: Feeder; km: number; point: MapPoint } | null = null;
  for (const f of data.feeders) {
    const r = nearestOnPolyline(p, f.path);
    if (!best || r.km < best.km) best = { feeder: f, km: r.km, point: r.point };
  }
  const b = best!;
  return { feeder: b.feeder, point: b.point, meters: b.km * 1000 };
}

export function nearestCandidateId(data: SparkData, p: MapPoint) {
  return data.candidates
    .filter((c) => !c.existing)
    .reduce((a, b) => (distanceKm(p, b.position) < distanceKm(p, a.position) ? b : a)).id;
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

// The demand model was calibrated on UP3 Surabaya Barat, with this many electric cars in the
// area and this many per SPKLU unit in Jawa Timur. Change them only when recalibrating.
const CALIBRATION = { evTotal: 1380, carsPerUnit: 16.2 };

/**
 * Candidate EV counts grow with each area's car total, so bring them back to the calibration
 * area's scale, times how busy public chargers are in that province (cars per SPKLU unit):
 * Jabodetabek chargers serve 3–4× more cars.
 */
function marketDepth(data: SparkData, p: MapPoint) {
  const area = regionAt(data.regions, p);
  const province = data.provinces.find((x) => x.id === area?.province);
  if (!area || !province) return 1;
  const busy = carsPerUnit(province) / CALIBRATION.carsPerUnit;
  return (CALIBRATION.evTotal / area.evTotal) * Math.min(2, Math.sqrt(busy));
}

/** Distance-weighted candidate EV counts → cars within 10 minutes (calibrated the same way). */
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
/** Partner readiness of a free spot, 1–5: unknown until someone is approached, so below average. */
const UNKNOWN_PARTNER = 2.2;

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

export function simulate(data: SparkData, s: Scenario, weights: Weights): SimResult {
  const p = s.position;
  const place = placeOf(data, p);
  const near = nearestFeeder(data, p);
  const kw = installedKw(s.dc, s.ac);
  const machines = s.dc + s.ac;
  const land = landNeed(s.dc, s.ac);

  // Demand: EV owners around the site, distance-weighted from the candidate survey
  const evNearby = data.candidates.reduce(
    (sum, c) => sum + c.evWithin10Min * Math.exp(-((distanceKm(p, c.position) / EV_SIGMA_KM) ** 2)),
    0
  );
  const evRaw = evNearby * marketDepth(data, p);

  // Competition: overlap with existing SPKLU catchments; busy stations leave demand unmet
  let competition = 0;
  let overlap = { pct: 0, station: null as ExistingStation | null };
  let queueSignal = 0;
  for (const e of data.stations) {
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
    partner: UNKNOWN_PARTNER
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
    nearestCandidateId: nearestCandidateId(data, p)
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

/** "pertengahan 2030" for a payback that ends mid-2030, when the site opens next year. */
export function paybackDate(years: number, asOf: Date) {
  if (!Number.isFinite(years) || years >= 99) return null;
  const t = asOf.getUTCFullYear() + 1 + years;
  const year = Math.floor(t);
  const frac = t - year;
  return `${frac < 0.34 ? 'awal' : frac < 0.67 ? 'pertengahan' : 'akhir'} ${year}`;
}

export function sameScenario(a: Scenario, b: Scenario) {
  return (
    a.placed === b.placed &&
    a.type === b.type &&
    Math.abs(a.position.x - b.position.x) < 0.5 &&
    Math.abs(a.position.y - b.position.y) < 0.5 &&
    a.dc === b.dc &&
    a.ac === b.ac &&
    a.marginRp === b.marginRp &&
    a.investOverride === b.investOverride
  );
}
