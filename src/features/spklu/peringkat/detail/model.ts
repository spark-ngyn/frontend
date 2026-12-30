// Derived numbers for the detail page. Everything comes from the candidate (capex, moderate
// payback, plan, feeder) and the latest average price per kWh.
import { UTILIZATION_LABEL } from '../../components/pins';
import { getFeeder, type SparkData } from '../../lib/dataset';
import { formatNumber, formatRupiahBillion } from '../../lib/format';
import { distanceKm, nearestOnPolyline } from '../../lib/geo';
import { SAFE_LOAD_PCT, feederStatus } from '../../lib/grid';
import {
  INVEST_KEYS,
  INVEST_LABELS,
  MARKET_KEYS,
  MARKET_LABELS,
  scoreCandidate
} from '../../lib/scoring';
import type {
  Candidate,
  GridStatus,
  InvestKey,
  MarketKey,
  ScoredCandidate,
  Weights
} from '../../types';

/** Share of moderate revenue kept as margin at moderate usage. */
const MARGIN_SHARE = 0.46;
/** Margin per unit of revenue that scales with usage, and the fixed costs (share of moderate revenue). */
const VARIABLE_MARGIN = 0.567;
const FIXED_COST = VARIABLE_MARGIN - MARGIN_SHARE;
const DISCOUNT = 0.1;
export const HORIZON_YEARS = 10;

export type ScenarioKey = 'optimis' | 'moderat' | 'pesimis';

export const SCENARIOS: { key: ScenarioKey; label: string; usage: number }[] = [
  { key: 'optimis', label: 'Optimis', usage: 1.31 },
  { key: 'moderat', label: 'Moderat', usage: 1 },
  { key: 'pesimis', label: 'Pesimis', usage: 0.77 }
];

export interface ScenarioResult {
  key: ScenarioKey;
  label: string;
  kwhPerDay: number;
  /** Rp billion per year */
  annualMargin: number;
  monthlyMarginMillion: number;
  paybackYears: number;
  npvBillion: number;
  irrPct: number;
  /** Cumulative cash (Rp billion) for year 0…10. */
  cumulative: number[];
}

const roundTo = (v: number, step: number) => Math.round(v / step) * step;

function annuity(rate: number, years: number) {
  return (1 - (1 + rate) ** -years) / rate;
}

function irr(capex: number, annual: number) {
  if (annual * HORIZON_YEARS <= capex) return 0;
  let lo = 0;
  let hi = 5;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (annual * annuity(mid, HORIZON_YEARS) > capex) lo = mid;
    else hi = mid;
  }
  return lo * 100;
}

export function moderateRevenueMillion(c: Candidate) {
  const annualMargin = c.capexBillion / c.paybackYears;
  return ((annualMargin / 12) * 1000) / MARGIN_SHARE;
}

/** @param tariffRp price per kWh charged to users. */
export function scenarios(c: Candidate, tariffRp: number): ScenarioResult[] {
  const revenue = moderateRevenueMillion(c); // Rp jt / bulan at moderate usage
  const moderateKwh = (revenue * 1e6) / (30 * tariffRp);
  return SCENARIOS.map(({ key, label, usage }) => {
    const monthly = revenue * (VARIABLE_MARGIN * usage - FIXED_COST);
    const annualMargin = (monthly * 12) / 1000;
    return {
      key,
      label,
      kwhPerDay: roundTo(moderateKwh * usage, 50),
      annualMargin,
      monthlyMarginMillion: monthly,
      paybackYears: key === 'moderat' ? c.paybackYears : c.capexBillion / annualMargin,
      npvBillion: annualMargin * annuity(DISCOUNT, HORIZON_YEARS) - c.capexBillion,
      irrPct: irr(c.capexBillion, annualMargin),
      cumulative: Array.from(
        { length: HORIZON_YEARS + 1 },
        (_, y) => -c.capexBillion + annualMargin * y
      )
    };
  });
}

// ── Station plan ────────────────────────────────────────────────────────────

/** Sockets per motor box. */
export const MOTOR_SOCKETS_PER_BOX = 3;
const BADMINTON_COURT_M2 = 82;

export function planFacts(c: Candidate) {
  const { dc, ac, motorBoxes, landM2 } = c.plan;
  const motorSockets = motorBoxes * MOTOR_SOCKETS_PER_BOX;
  const cars = dc * 2 + ac;
  const loadKw = dc * 50 + ac * 22 + motorSockets * 3;
  const g = gcd(dc, ac);
  const ratio =
    dc && ac ? `Cepat:biasa ${dc / g}:${ac / g}` : dc ? 'Semua cepat (DC)' : 'Semua biasa (AC)';
  const habit =
    dc >= ac * 2
      ? 'pengguna sekitar umumnya mampir sebentar'
      : dc > ac
        ? 'campuran mampir sebentar dan parkir lama'
        : 'pengguna sekitar umumnya parkir lama';
  return {
    dc,
    ac,
    motorSockets,
    cars,
    landM2,
    loadMw: loadKw / 1000,
    courts: Math.max(1, Math.round(landM2 / BADMINTON_COURT_M2)),
    note: `${ratio} · ${habit}`
  };
}

function gcd(a: number, b: number): number {
  return b === 0 ? a || 1 : gcd(b, a % b);
}

// ── Grid ────────────────────────────────────────────────────────────────────

/** What a cable to the feeder costs, Rp million per metre. */
const CABLE_MILLION_PER_M = 2.5;
/** Extra grid work next to the cable: a transformer, or a new substation bay. */
const UPGRADE_MILLION: Record<GridStatus, number> = { ok: 0, warn: 450, critical: 1200 };

/** The site's feeder before and after the planned station; null when the feeder is unknown. */
export function gridFacts(data: SparkData, c: Candidate) {
  const feeder = getFeeder(data, c.feederId);
  if (!feeder) return null;
  const distanceM = roundTo(nearestOnPolyline(c.position, feeder.path).km * 1000, 10);
  const addMw = planFacts(c).loadMw;
  const addPct = (addMw / feeder.capacityMw) * 100;
  const afterPct = feeder.loadPct + addPct;
  return {
    name: feeder.name,
    substation: feeder.substation,
    distanceM,
    connectMillion: roundTo(distanceM * CABLE_MILLION_PER_M, 10) + UPGRADE_MILLION[c.grid],
    nowPct: feeder.loadPct,
    afterPct,
    nowMw: (feeder.loadPct / 100) * feeder.capacityMw,
    addMw,
    safePct: SAFE_LOAD_PCT,
    statusAfter: feederStatus(afterPct)
  };
}

// ── Reach (10 minutes of city driving ≈ 3 km at ±18 km/h) ──────────────────

const REACH_KM = 3;
/** Anything this close is the site itself (an existing station, or the mall the pin sits in). */
const SAME_SITE_KM = 0.15;

/** "450 m" under 1 km, "1,4 km" above. */
export function formatDistance(km: number) {
  return km < 1 ? `${formatNumber(Math.round(km * 100) * 10)} m` : `${formatNumber(km, 1)} km`;
}

export function reachFacts(data: SparkData, c: Candidate) {
  const stations = data.stations
    .map((s) => ({ ...s, km: distanceKm(s.position, c.position) }))
    .filter((s) => s.km > SAME_SITE_KM && s.km <= REACH_KM)
    .toSorted((a, b) => a.km - b.km);
  const places = data.pois
    .map((p) => ({ name: p.name, km: distanceKm(p.position, c.position) }))
    .filter((p) => p.km > SAME_SITE_KM)
    .toSorted((a, b) => a.km - b.km)
    .slice(0, 3);
  return { stations, places, reachKm: REACH_KM };
}

// ── Score breakdown ─────────────────────────────────────────────────────────

export interface IndicatorRow {
  key: MarketKey | InvestKey;
  group: 'market' | 'invest';
  label: string;
  value: number;
  /** Weight as % of its group (normalised). */
  weightPct: number;
  evidence: string;
}

/** One line per indicator with the figure behind it, all from the dataset. */
function evidence(data: SparkData, c: Candidate): Record<MarketKey | InvestKey, string> {
  const { stations, places } = reachFacts(data, c);
  const [nearest] = stations;
  const [place] = places;
  const queue = Math.max(0, ...stations.map((s) => s.queuePct));
  const feeder = getFeeder(data, c.feederId);
  return {
    demand: `${formatNumber(c.evWithin10Min)} mobil listrik dalam 10 menit berkendara`,
    gap: nearest
      ? `SPKLU terdekat ${formatDistance(nearest.km)}, ${UTILIZATION_LABEL[nearest.utilization].toLowerCase()}`
      : `Belum ada SPKLU lain dalam ${REACH_KM} km`,
    access: place ? `${place.name} berjarak ${formatDistance(place.km)}` : c.district,
    queue:
      queue > 0
        ? `Antrean SPKLU sekitar sampai ${queue}% jam operasi`
        : 'Jarang ada antrean di SPKLU sekitar',
    economics: `Modal ${formatRupiahBillion(c.capexBillion)}, kembali ±${formatNumber(c.paybackYears, 1)} tahun`,
    grid: feeder
      ? `Penyulang ${feeder.name}, beban ${feeder.loadPct}%`
      : 'Penyulang belum terpetakan',
    land: `Butuh lahan ±${formatNumber(c.plan.landM2)} m²`,
    partner: 'Penilaian awal, pastikan ke pemilik lahan'
  };
}

export function indicatorRows(data: SparkData, c: Candidate, weights: Weights) {
  const notes = evidence(data, c);
  const mTotal = MARKET_KEYS.reduce((s, k) => s + weights.market[k], 0) || 1;
  const iTotal = INVEST_KEYS.reduce((s, k) => s + weights.invest[k], 0) || 1;
  const market: IndicatorRow[] = MARKET_KEYS.map((k) => ({
    key: k,
    group: 'market',
    label: MARKET_LABELS[k],
    value: c.market[k],
    weightPct: Math.round((weights.market[k] / mTotal) * 100),
    evidence: notes[k]
  }));
  const invest: IndicatorRow[] = INVEST_KEYS.map((k) => ({
    key: k,
    group: 'invest',
    label: INVEST_LABELS[k],
    value: c.invest[k],
    weightPct: Math.round((weights.invest[k] / iTotal) * 100),
    evidence: notes[k]
  }));
  return { market, invest };
}

const STRENGTH_NOTE: Record<MarketKey | InvestKey, string> = {
  demand: 'Banyak calon pengguna',
  gap: 'Pesaing masih jauh',
  access: 'Mudah dijangkau',
  queue: 'Antrean sekitar jadi bukti',
  economics: 'Arus kas sehat',
  grid: 'Sambung cepat',
  land: 'Lahan siap dipakai',
  partner: 'Mitra sudah siap'
};

const IMPROVE_ACTION: Record<MarketKey | InvestKey, string> = {
  demand: 'Promosi ke pemilik EV',
  gap: 'Pilih titik lebih jauh dari pesaing',
  access: 'Perbaiki akses masuk',
  queue: 'Pantau antrean sekitar',
  economics: 'Tekan biaya investasi',
  grid: 'Perkuat jaringan',
  land: 'Amankan lahan & izin',
  partner: 'Dapat mitra lahan'
};

/** Strongest indicator, and the weakest one with the score it would reach at 5/5. */
export function strengths(data: SparkData, c: ScoredCandidate, weights: Weights) {
  const { market, invest } = indicatorRows(data, c, weights);
  const rows = [...market, ...invest];
  const strongest = rows.toSorted((a, b) => b.value - a.value || b.weightPct - a.weightPct)[0];
  const weakest = rows.toSorted((a, b) => a.value - b.value || b.weightPct - a.weightPct)[0];
  const improved: Candidate =
    weakest.group === 'market'
      ? { ...c, market: { ...c.market, [weakest.key]: 5 } }
      : { ...c, invest: { ...c.invest, [weakest.key]: 5 } };
  const projected = scoreCandidate(improved, weights).score;
  return {
    strongest: { ...strongest, note: STRENGTH_NOTE[strongest.key] },
    weakest: { ...weakest, note: `${IMPROVE_ACTION[weakest.key]} → skor ±${projected}`, projected }
  };
}

const VERDICT = {
  invest: 'Layak dibangun dengan anggaran PLN',
  partnership: 'Pasar bagus, lebih cocok lewat mitra',
  optimize: 'Tingkatkan SPKLU yang sudah ada',
  explore: 'Pantau dulu, lengkapi data'
} as const;

export function verdict(c: ScoredCandidate) {
  const demand =
    c.market.demand >= 4
      ? 'Permintaan tinggi'
      : c.market.demand >= 3
        ? 'Permintaan sedang'
        : 'Permintaan rendah';
  const gap =
    c.market.gap >= 4
      ? 'SPKLU terdekat jauh'
      : c.market.gap >= 3
        ? 'pesaing cukup jauh'
        : 'SPKLU lain dekat';
  const grid =
    c.grid === 'ok'
      ? 'jaringan siap'
      : c.grid === 'warn'
        ? 'perlu tambah trafo'
        : 'perlu gardu baru';
  return { title: VERDICT[c.recommendation], reasons: `${demand} · ${gap} · ${grid}` };
}
