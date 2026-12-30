// Reporting periods and the numbers behind them. Every period-dependent figure on the page comes
// from the same monthly metrics, so the KPI cards, the chart and the footnote always agree.
import type { MonthlyMetric } from '../api/types';
import type { SparkData } from '../lib/dataset';
import { BUSY_PCT, IDLE_PCT } from '../lib/utilization';
import type { ExistingStation, Recommendation, Utilization } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export interface Period {
  id: string;
  /** "Jan – Nov 2026" */
  label: string;
  /** "Jan–Nov 2025", the same months a year earlier. */
  compare: string;
  year: number;
  /** Inclusive months, 1–12. */
  start: number;
  end: number;
}

/** Periods of the latest year: to date, second half, last full quarter, first half, last month. */
export function buildPeriods(metrics: MonthlyMetric[]): Period[] {
  const [year, latest] = metrics[metrics.length - 1].month.split('-').map(Number);
  const quarterEnd = Math.floor(latest / 3) * 3;
  const ranges = [
    [1, latest],
    [7, latest],
    [quarterEnd - 2, quarterEnd],
    [1, 6],
    [latest, latest]
  ].filter(([start, end]) => start >= 1 && start <= end && end <= latest);

  const periods = ranges.map(([start, end]): Period => {
    const months = (separator: string) =>
      start === end ? MONTHS[end - 1] : `${MONTHS[start - 1]}${separator}${MONTHS[end - 1]}`;
    return {
      id: `${year}-${start}-${end}`,
      label: `${months(' – ')} ${year}`,
      compare: `${months('–')} ${year - 1}`,
      year,
      start,
      end
    };
  });
  return periods.filter((p, i) => periods.findIndex((other) => other.id === p.id) === i);
}

export interface MonthEnergy {
  month: string;
  /** Energy sold, thousand kWh, in the period's year and the year before. */
  current: number;
  previous: number;
}

/** Growth figures are null when last year's numbers are missing. */
export interface PeriodSummary {
  units: number;
  unitsAdded: number | null;
  locations: number;
  /** Juta kWh */
  energyMillion: number;
  energyGrowthPct: number | null;
  /** Rp miliar */
  transactionBillion: number;
  transactionGrowthPct: number | null;
  utilizationPct: number;
  utilizationDelta: number | null;
  evCars: number;
  evGrowthPct: number | null;
  /** This period's energy ÷ the same months a year earlier. */
  growthMultiple: number | null;
  months: MonthEnergy[];
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const growthPct = (now: number, before: number) => (before > 0 ? (now / before - 1) * 100 : null);

export function summarize(metrics: MonthlyMetric[], period: Period): PeriodSummary {
  const { year, start, end } = period;
  const byMonth = new Map(metrics.map((m) => [m.month, m]));
  const metric = (y: number, m: number) => byMonth.get(`${y}-${String(m).padStart(2, '0')}`);
  const range = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const totals = (y: number) => {
    const rows = range.map((m) => metric(y, m)).filter((m) => m !== undefined);
    const utils = rows.map((m) => m.util_pct).filter((v) => v !== null);
    return {
      energy: sum(rows.map((m) => m.energy_mwh ?? 0)),
      // MWh × Rp/kWh = thousand rupiah
      transaction: sum(rows.map((m) => (m.energy_mwh ?? 0) * (m.price_rp_per_kwh ?? 0))) / 1e6,
      utilization: utils.length > 0 ? sum(utils) / utils.length : null
    };
  };
  const now = totals(year);
  const before = totals(year - 1);
  const last = metric(year, end);
  const unitsBefore = (start === 1 ? metric(year - 1, 12) : metric(year, start - 1))?.units;
  const units = last?.units ?? 0;
  const utilization = now.utilization ?? 0;

  return {
    units,
    unitsAdded: unitsBefore ? units - unitsBefore : null,
    locations: last?.locations ?? 0,
    energyMillion: now.energy / 1000,
    energyGrowthPct: growthPct(now.energy, before.energy),
    transactionBillion: now.transaction,
    transactionGrowthPct: growthPct(now.transaction, before.transaction),
    utilizationPct: utilization,
    utilizationDelta: before.utilization === null ? null : utilization - before.utilization,
    evCars: last?.ev_cars ?? 0,
    evGrowthPct: last?.ev_growth_pct ?? null,
    growthMultiple: before.energy > 0 ? now.energy / before.energy : null,
    months: range.map((m) => ({
      month: MONTHS[m - 1],
      current: metric(year, m)?.energy_mwh ?? 0,
      previous: metric(year - 1, m)?.energy_mwh ?? 0
    }))
  };
}

/** Rank (1–5) of a priority kab/kota: they come best first. */
export const priorityRank = (data: SparkData, id: string) =>
  data.priorityAreas.findIndex((a) => a.id === id) + 1;

/** Choropleth fills: the design's pastel map swatches (theme tokens, so dark mode works). */
export const REGION_FILL: Record<Recommendation, string> = {
  invest: 'var(--map-rec-invest)',
  partnership: 'var(--map-rec-partner)',
  optimize: 'var(--map-rec-optimize)',
  explore: 'var(--map-rec-explore)'
};

export const REC_HINT: Record<Recommendation, string> = {
  invest: 'bangun sendiri',
  partnership: 'gandeng mitra',
  optimize: 'benahi yang ada',
  explore: 'pantau dulu'
};

export const DECISIONS: { rec: Recommendation; unit: string; note: string }[] = [
  { rec: 'invest', unit: 'lokasi', note: 'Dibangun dengan anggaran PLN' },
  { rec: 'partnership', unit: 'lokasi', note: 'Kerja sama dengan pemilik lahan' },
  { rec: 'optimize', unit: 'SPKLU', note: 'Tambah/ganti mesin yang ada' },
  { rec: 'explore', unit: 'lokasi', note: 'Lengkapi data dulu' }
];

/** Mapped SPKLU locations per usage band. */
export function utilizationBands(stations: ExistingStation[]) {
  const count = (u: Utilization) => stations.filter((s) => s.utilization === u).length;
  return [
    {
      id: 'padat',
      label: 'Sering antre',
      hint: `dipakai ≥ ${BUSY_PCT}% waktu`,
      count: count('padat'),
      fill: 'bg-status-critical'
    },
    {
      id: 'normal',
      label: 'Normal',
      hint: `dipakai ${IDLE_PCT}–${BUSY_PCT}% waktu`,
      count: count('normal'),
      fill: 'bg-border-strong'
    },
    {
      id: 'sepi',
      label: 'Jarang dipakai',
      hint: `dipakai < ${IDLE_PCT}% waktu`,
      count: count('sepi'),
      fill: 'bg-brand-blue-600'
    }
  ] satisfies { id: Utilization; label: string; hint: string; count: number; fill: string }[];
}
