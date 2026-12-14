// Java-wide figures for the Ringkasan screen, per province and for the priority cities.
//
// Sources (public, checked Dec 2026):
// - SPKLU units per province, Dec 2025: Kementerian ESDM, as reported by CNN Indonesia
//   (3 Feb 2026) and Databoks. DKI 1.438, Jabar 827, Banten 473, Jatim 446, Jateng 335;
//   Jateng + DIY together 383, so DIY ≈ 48. Nov 2026 = Dec 2025 + ~22% (2026 build-out pace).
// - Battery-electric cars: no official per-province count is published. Estimated from
//   Gaikindo wholesale (43.188 BEV in 2024, 103.931 in 2025), Dishub DKI (169.793 EVs in
//   Jakarta in 2025, 52% of them motorcycles), Dishub Jabar (36.972 battery EVs, Dec 2024) and
//   PLN UID Jatim (±3.500 cars, Nov 2025), grown to Nov 2026.
// Treat the EV numbers as estimates: the UI says so next to them.

import type { Recommendation } from '../types';

export type ProvinceId = 'banten' | 'dki' | 'jabar' | 'jateng' | 'diy' | 'jatim';

export interface Province {
  id: ProvinceId;
  name: string;
  /** Battery-electric cars, estimate for Nov 2026. */
  evCars: number;
  /** SPKLU units of every operator, Dec 2025 (ESDM). */
  units2025: number;
  /** SPKLU units, estimate for Nov 2026. */
  units: number;
  recommendation: Recommendation;
  score: number;
  note: string;
  /** Where the name sits on the Ringkasan map, as [lng, lat]. */
  labelAt: [number, number];
}

export const PROVINCES: Province[] = [
  {
    id: 'banten',
    name: 'Banten',
    evCars: 39_800,
    units2025: 473,
    units: 581,
    recommendation: 'invest',
    score: 86,
    note: 'Paling banyak mobil listrik per unit SPKLU di Jawa',
    labelAt: [105.85, -6.55]
  },
  {
    id: 'dki',
    name: 'DKI Jakarta',
    evCars: 98_400,
    units2025: 1_438,
    units: 1_712,
    recommendation: 'partnership',
    score: 78,
    note: 'SPKLU terbanyak, tapi lahan mahal: gandeng mal dan gedung',
    labelAt: [106.3, -5.93]
  },
  {
    id: 'jabar',
    name: 'Jawa Barat',
    evCars: 52_700,
    units2025: 827,
    units: 1_034,
    recommendation: 'invest',
    score: 82,
    note: 'Pemilik mobil listrik tumbuh cepat di Bekasi, Depok, Bogor',
    labelAt: [108.1, -7.25]
  },
  {
    id: 'jateng',
    name: 'Jawa Tengah',
    evCars: 7_300,
    units2025: 335,
    units: 421,
    recommendation: 'explore',
    score: 54,
    note: 'Ramai saat mudik di tol Trans Jawa, sepi di luar itu',
    labelAt: [109.75, -7.2]
  },
  {
    id: 'diy',
    name: 'DI Yogyakarta',
    evCars: 2_600,
    units2025: 48,
    units: 63,
    recommendation: 'partnership',
    score: 66,
    note: 'Kota wisata, SPKLU masih sedikit',
    labelAt: [110.1, -8.2]
  },
  {
    id: 'jatim',
    name: 'Jawa Timur',
    evCars: 8_900,
    units2025: 446,
    units: 548,
    recommendation: 'optimize',
    score: 61,
    note: 'SPKLU sudah cukup banyak, pemakaiannya belum merata',
    labelAt: [112.55, -7.75]
  }
];

export function getProvince(id: ProvinceId) {
  const province = PROVINCES.find((p) => p.id === id);
  if (!province) throw new Error(`Unknown province ${id}`);
  return province;
}

/** Cars per SPKLU unit: the plainest "is supply keeping up" signal. */
export const carsPerUnit = (p: Province) => p.evCars / p.units;

export interface PriorityArea {
  id: string;
  name: string;
  /** Short name for the map pill. */
  short: string;
  province: ProvinceId;
  score: number;
  recommendation: Recommendation;
  note: string;
  /** City centre, [lng, lat]. */
  at: [number, number];
  /** Where its numbered pill sits on the Ringkasan map, [lng, lat] (callout when apart). */
  pillAt: [number, number];
  /** The area the detailed screens (Peta, Peringkat, Jaringan, Simulasi) are built for. */
  pilot?: boolean;
}

/** Five kab/kota with the highest combined score, best first. */
export const PRIORITY_AREAS: PriorityArea[] = [
  {
    id: 'kota-tangerang-selatan',
    name: 'Kota Tangerang Selatan',
    short: 'Tangsel',
    province: 'banten',
    score: 91,
    recommendation: 'invest',
    note: 'BSD dan Bintaro: pemilik padat, antre di jam pulang kerja',
    at: [106.71, -6.29],
    pillAt: [106.1, -7.42]
  },
  {
    id: 'kota-bekasi',
    name: 'Kota Bekasi',
    short: 'Bekasi',
    province: 'jabar',
    score: 87,
    recommendation: 'invest',
    note: 'Komuter ke Jakarta, SPKLU umum masih jarang',
    at: [106.99, -6.24],
    pillAt: [107.65, -5.92]
  },
  {
    id: 'kota-bandung',
    name: 'Kota Bandung',
    short: 'Bandung',
    province: 'jabar',
    score: 80,
    recommendation: 'partnership',
    note: 'Ramai akhir pekan, mal dan hotel siap bermitra',
    at: [107.61, -6.91],
    pillAt: [107.85, -6.55]
  },
  {
    id: 'kota-yogyakarta',
    name: 'Kota Yogyakarta',
    short: 'Yogyakarta',
    province: 'diy',
    score: 74,
    recommendation: 'partnership',
    note: 'Kota wisata, baru sedikit SPKLU umum',
    at: [110.37, -7.8],
    pillAt: [110.45, -8.45]
  },
  {
    id: 'kota-surabaya',
    name: 'Kota Surabaya',
    short: 'Surabaya',
    province: 'jatim',
    score: 70,
    recommendation: 'optimize',
    note: 'SPKLU cukup, pemakaian belum merata antarlokasi',
    at: [112.68, -7.27],
    pillAt: [112.2, -6.45],
    pilot: true
  }
];

// Ringkasan map frame. Keep in step with the generator of ringkasan/region-paths.ts.
export const JAVA_MAP = { width: 900, height: 305 };
const LNG0 = 105.05;
const LAT0 = -5.7;
const K = 90.7;
const PAD = 10;
const STRETCH = 1.008;

/** [lng, lat] → position in the Ringkasan map frame. */
export function projectJava([lng, lat]: [number, number]) {
  return { x: (lng - LNG0) * K + PAD, y: (LAT0 - lat) * K * STRETCH + PAD };
}

/** Province totals, so the summary never disagrees with the per-province table. */
export const JAVA_TOTAL = {
  evCars: PROVINCES.reduce((s, p) => s + p.evCars, 0),
  units2025: PROVINCES.reduce((s, p) => s + p.units2025, 0),
  units: PROVINCES.reduce((s, p) => s + p.units, 0)
};
