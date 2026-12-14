// Ringkasan SPKLU Pulau Jawa. Monthly series drive every period-dependent number on the page,
// so the KPI cards, the chart and the footnote always agree. Units and EV totals end at the
// province figures in data/java.ts; energy and utilisation are modelled from those units,
// not taken from any operator's transaction records.
import { JAVA_TOTAL, PRIORITY_AREAS } from '../data/java';
import type { Recommendation } from '../types';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];

/**
 * Energi terjual per bulan, ribu kWh, all SPKLU on Java. About 1.700–1.800 kWh per unit a
 * month in 2026; Lebaran (Mar 2026, end of Mar 2025) shows as a bump.
 */
export const ENERGY_2026 = [5480, 5390, 6610, 5940, 6230, 6480, 6870, 6950, 7180, 7460, 7720];
export const ENERGY_2025 = [1720, 1690, 2280, 2610, 2590, 2860, 3170, 3420, 3740, 4090, 4460];

/** Average price paid incl. PPJ, Rp miliar per ribu kWh (≈ Rp 2.575/kWh 2026, Rp 2.545/kWh 2025). */
const TARIFF_2026 = 0.002575;
const TARIFF_2025 = 0.002545;

/** SPKLU units (every operator) and locations at the end of each month; Dec 2025 per ESDM. */
const UNITS_DEC_2025 = JAVA_TOTAL.units2025;
const SPKLU_UNITS = [3624, 3688, 3757, 3821, 3893, 3970, 4042, 4111, 4185, 4268, JAVA_TOTAL.units];
const SPKLU_LOCATIONS = [1611, 1639, 1670, 1698, 1730, 1764, 1796, 1827, 1860, 1897, 1937];

/** Share of time machines are charging, %: energy per unit ÷ what a unit could deliver. */
const UTIL_2026 = [9.6, 9.3, 11.2, 9.9, 10.2, 10.4, 10.8, 10.8, 10.9, 11.2, 11.3];
const UTIL_2025 = [4.1, 3.9, 5.2, 5.8, 5.6, 6.0, 6.5, 6.8, 7.3, 7.7, 8.2];
export const UTIL_TARGET = 15;

/** Battery-electric cars on Java (estimate, one month behind) and year-on-year growth, %. */
const EV_REGISTERED = [
  134_700,
  141_200,
  148_000,
  154_600,
  161_900,
  169_000,
  176_100,
  183_500,
  191_600,
  200_300,
  JAVA_TOTAL.evCars
];
const EV_YOY = [112, 108, 104, 100, 97, 94, 92, 90, 88, 86, 85];

export interface Period {
  id: string;
  label: string;
  /** "Jan–Nov 2025", the same months a year earlier. */
  compare: string;
  /** Inclusive month indexes into the series above. */
  start: number;
  end: number;
}

export const PERIODS: Period[] = [
  {
    id: 'jan-nov',
    label: 'Jan – Nov 2026',
    compare: 'Jan–Nov 2025',
    start: 0,
    end: 10
  },
  {
    id: 'jul-nov',
    label: 'Jul – Nov 2026',
    compare: 'Jul–Nov 2025',
    start: 6,
    end: 10
  },
  {
    id: 'jul-sep',
    label: 'Jul – Sep 2026',
    compare: 'Jul–Sep 2025',
    start: 6,
    end: 8
  },
  {
    id: 'jan-jun',
    label: 'Jan – Jun 2026',
    compare: 'Jan–Jun 2025',
    start: 0,
    end: 5
  },
  { id: 'nov', label: 'Nov 2026', compare: 'Nov 2025', start: 10, end: 10 }
];

export const DEFAULT_PERIOD = PERIODS[0];

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const mean = (values: number[]) => sum(values) / values.length;

export interface MonthEnergy {
  index: number;
  month: string;
  current: number;
  previous: number;
}

export interface PeriodSummary {
  units: number;
  unitsAdded: number;
  locations: number;
  /** Juta kWh */
  energyMillion: number;
  energyGrowthPct: number;
  /** Rp miliar */
  transactionBillion: number;
  transactionGrowthPct: number;
  utilizationPct: number;
  utilizationDelta: number;
  evRegistered: number;
  evGrowthPct: number;
  evSource: string;
  /** 2026 energy ÷ 2025 energy for the same months. */
  growthMultiple: number;
  months: MonthEnergy[];
}

export function summarize(period: Period): PeriodSummary {
  const { start, end } = period;
  const slice = <T>(values: T[]) => values.slice(start, end + 1);
  const energy = sum(slice(ENERGY_2026));
  const energyPrev = sum(slice(ENERGY_2025));
  const transaction = energy * TARIFF_2026;
  const transactionPrev = energyPrev * TARIFF_2025;
  const utilization = mean(slice(UTIL_2026));
  const sourceMonth = end === 0 ? 'Des 2025' : `${MONTHS[end - 1]} 2026`;

  return {
    units: SPKLU_UNITS[end],
    unitsAdded: SPKLU_UNITS[end] - (start === 0 ? UNITS_DEC_2025 : SPKLU_UNITS[start - 1]),
    locations: SPKLU_LOCATIONS[end],
    energyMillion: energy / 1000,
    energyGrowthPct: (energy / energyPrev - 1) * 100,
    transactionBillion: transaction,
    transactionGrowthPct: (transaction / transactionPrev - 1) * 100,
    utilizationPct: utilization,
    utilizationDelta: utilization - mean(slice(UTIL_2025)),
    evRegistered: EV_REGISTERED[end],
    evGrowthPct: EV_YOY[end],
    evSource: `Estimasi, ${sourceMonth}`,
    growthMultiple: energy / energyPrev,
    months: slice(MONTHS).map((month, i) => ({
      index: start + i,
      month,
      current: ENERGY_2026[start + i],
      previous: ENERGY_2025[start + i]
    }))
  };
}

// ---------------------------------------------------------------------------------------------
// Peta prioritas

/** Rank (1–5) of each priority kab/kota, by its order in PRIORITY_AREAS. */
export const PRIORITY_RANK: Record<string, number> = Object.fromEntries(
  PRIORITY_AREAS.map((area, i) => [area.id, i + 1])
);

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

// ---------------------------------------------------------------------------------------------
// Keputusan bulan ini & keterpakaian

export const DECISIONS: {
  rec: Recommendation;
  count: number;
  unit: string;
  note: string;
}[] = [
  {
    rec: 'invest',
    count: 64,
    unit: 'lokasi',
    note: 'Dibangun dengan anggaran PLN'
  },
  {
    rec: 'partnership',
    count: 97,
    unit: 'lokasi',
    note: 'Kerja sama dengan pemilik lahan'
  },
  {
    rec: 'optimize',
    count: 212,
    unit: 'SPKLU',
    note: 'Tambah/ganti mesin yang ada'
  },
  { rec: 'explore', count: 138, unit: 'lokasi', note: 'Lengkapi data dulu' }
];

export const UTILIZATION_BANDS = [
  {
    id: 'busy',
    label: 'Sering antre',
    hint: 'dipakai > 18% waktu',
    count: 412,
    fill: 'bg-status-critical'
  },
  {
    id: 'normal',
    label: 'Normal',
    hint: 'dipakai 5–18% waktu',
    count: 2236,
    fill: 'bg-border-strong'
  },
  {
    id: 'idle',
    label: 'Jarang dipakai',
    hint: 'dipakai < 5% waktu',
    count: 1711,
    fill: 'bg-brand-blue-600'
  }
] as const;

export type UtilizationBandId = (typeof UTILIZATION_BANDS)[number]['id'];
