// Dummy data for "Ringkasan SPKLU Jawa Timur". Monthly series drive every period-dependent
// number on the page, so the KPI cards, the chart and the footnote always agree.
import { PRIORITY_REGIONS } from '../data/network';
import type { Recommendation } from '../types';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];

/** Energi terjual per bulan, ribu kWh. */
export const ENERGY_2026 = [310, 352, 401, 448, 502, 561, 618, 655, 702, 748, 790];
export const ENERGY_2025 = [82, 94, 106, 120, 134, 148, 165, 175, 186, 199, 210.6];

/** Average tariff, Rp miliar per ribu kWh (Rp 2.464/kWh in 2026, Rp 2.716/kWh in 2025). */
const TARIFF_2026 = 0.002464;
const TARIFF_2025 = 0.002716;

/** SPKLU units and locations at the end of each month; Dec 2025 closed at 277 units. */
const UNITS_DEC_2025 = 277;
const SPKLU_UNITS = [280, 284, 287, 290, 294, 298, 301, 305, 308, 312, 315];
const SPKLU_LOCATIONS = [160, 162, 164, 166, 168, 170, 171, 173, 175, 177, 178];

/** Share of time machines are charging, %. */
const UTIL_2026 = [19.6, 19.3, 19.0, 18.8, 18.6, 18.4, 18.2, 18.0, 17.8, 17.7, 17.0];
const UTIL_2025 = [21.0, 21.0, 20.9, 20.8, 20.7, 20.6, 20.4, 20.2, 20.1, 20.0, 19.8];
export const UTIL_TARGET = 25;

/** Registered EVs (Samsat data lags one month) and year-on-year growth, %. */
const EV_REGISTERED = [27150, 28300, 29500, 30700, 32000, 33400, 34800, 36300, 37900, 39800, 41820];
const EV_YOY = [49, 50, 51, 52, 53, 54, 55, 56, 56, 57, 58];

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
    evSource: `Samsat, ${sourceMonth}`,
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
// Peta prioritas: one entry per UP3 region drawn on the 660 × 400 province map.

export interface MapRegion {
  id: string;
  name: string;
  recommendation: Recommendation;
  score: number;
  note: string;
  /** Centre of the region's bounding box, used to anchor the hover tooltip. */
  center: { x: number; y: number };
  /** Plain name label (non-priority regions), top-left in map px. */
  label?: { x: number; y: number };
  /** Numbered pill (priority regions), top-left in map px. */
  pill?: { x: number; y: number };
}

const priority = (id: string) => {
  const region = PRIORITY_REGIONS.find((r) => r.id === id);
  if (!region) throw new Error(`Unknown priority region ${id}`);
  return region;
};

const fromPriority = (
  id: string,
  shortName: string,
  center: MapRegion['center'],
  pill: MapRegion['pill']
): MapRegion => {
  const region = priority(id);
  return {
    id,
    name: shortName,
    recommendation: region.recommendation,
    score: region.score,
    note: region.note,
    center,
    pill
  };
};

export const MAP_REGIONS: MapRegion[] = [
  fromPriority('up3-surabaya-barat', 'UP3 Surabaya Barat', { x: 337, y: 90 }, { x: 241.2, y: 22 }),
  fromPriority('up3-gresik', 'Gresik', { x: 273, y: 88 }, { x: 210.5, y: 72 }),
  fromPriority('up3-sidoarjo', 'Sidoarjo', { x: 342, y: 165 }, { x: 346, y: 140 }),
  fromPriority('up3-malang', 'Malang', { x: 332, y: 261 }, { x: 277.5, y: 250 }),
  fromPriority('up3-banyuwangi', 'Banyuwangi', { x: 612, y: 301 }, { x: 533.5, y: 288 }),
  {
    id: 'up3-mojokerto',
    name: 'Mojokerto',
    recommendation: 'optimize',
    score: 68,
    note: '6 SPKLU di jalur tol, 2 sering antre',
    center: { x: 270, y: 179 },
    label: { x: 257.5, y: 162 }
  },
  {
    id: 'up3-pasuruan',
    name: 'Pasuruan',
    recommendation: 'partnership',
    score: 70,
    note: 'Rest area tol siap bermitra',
    center: { x: 419, y: 236 },
    label: { x: 386, y: 196 }
  },
  {
    id: 'up3-kediri',
    name: 'Kediri',
    recommendation: 'optimize',
    score: 64,
    note: 'Mesin lama, daya 22 kW',
    center: { x: 225, y: 230 },
    label: { x: 200.5, y: 220 }
  },
  {
    id: 'up3-madiun',
    name: 'Madiun',
    recommendation: 'optimize',
    score: 58,
    note: '4 SPKLU jarang dipakai',
    center: { x: 128, y: 150 },
    label: { x: 117, y: 168 }
  },
  {
    id: 'up3-ponorogo',
    name: 'Ponorogo',
    recommendation: 'explore',
    score: 46,
    note: 'Data lalu lintas belum lengkap',
    center: { x: 102, y: 249 },
    label: { x: 89, y: 248 }
  },
  {
    id: 'up3-bojonegoro',
    name: 'Bojonegoro',
    recommendation: 'explore',
    score: 49,
    note: 'Pemilik EV masih sedikit',
    center: { x: 159, y: 93 },
    label: { x: 143.5, y: 104 }
  },
  {
    id: 'up3-jember',
    name: 'Jember',
    recommendation: 'optimize',
    score: 66,
    note: '3 SPKLU kampus perlu mesin tambahan',
    center: { x: 490, y: 275 },
    label: { x: 483.5, y: 274 }
  },
  {
    id: 'up3-situbondo',
    name: 'Situbondo',
    recommendation: 'explore',
    score: 52,
    note: 'Jalur pantura, survei lahan berjalan',
    center: { x: 564, y: 225 },
    label: { x: 529.5, y: 196 }
  }
];

/** Rank (1–5) of each priority region, by its order in PRIORITY_REGIONS. */
export const PRIORITY_RANK: Record<string, number> = Object.fromEntries(
  PRIORITY_REGIONS.map((region, i) => [region.id, i + 1])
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
    count: 12,
    unit: 'lokasi',
    note: 'Dibangun dengan anggaran PLN'
  },
  {
    rec: 'partnership',
    count: 18,
    unit: 'lokasi',
    note: 'Kerja sama dengan pemilik lahan'
  },
  {
    rec: 'optimize',
    count: 23,
    unit: 'SPKLU',
    note: 'Tambah/ganti mesin yang ada'
  },
  { rec: 'explore', count: 31, unit: 'lokasi', note: 'Lengkapi data dulu' }
];

export const UTILIZATION_BANDS = [
  {
    id: 'busy',
    label: 'Sering antre',
    hint: 'dipakai > 60% waktu',
    count: 42,
    fill: 'bg-status-critical'
  },
  {
    id: 'normal',
    label: 'Normal',
    hint: 'dipakai 10–60% waktu',
    count: 177,
    fill: 'bg-border-strong'
  },
  {
    id: 'idle',
    label: 'Jarang dipakai',
    hint: 'dipakai < 10% waktu',
    count: 96,
    fill: 'bg-brand-blue-600'
  }
] as const;

export type UtilizationBandId = (typeof UTILIZATION_BANDS)[number]['id'];
