// How busy an existing SPKLU is likely to be, from what is public about it: the kind of place,
// charger power, how many machines, and the region. A model, not metered data: it gives each
// site plausible, stable figures until the backend serves real ones.
import type { ProvinceId } from '../data/java';
import type { Utilization } from '../types';

type SiteKind =
  | 'center'
  | 'restArea'
  | 'plnHub'
  | 'mall'
  | 'food'
  | 'dealer'
  | 'hotel'
  | 'campus'
  | 'health'
  | 'worship'
  | 'public'
  | 'plnOffice'
  | 'other';

const KIND_PATTERNS: [SiteKind, RegExp][] = [
  ['center', /\bcenter\b/i],
  ['restArea', /\brest area\b|\btravoy\b/i],
  ['plnHub', /\b(uid|up3)\b/i],
  ['mall', /\bmall\b|transmart|\bicon\b|gwalk|g-walk|plaza|\bpark\b/i],
  ['food', /resto|kofie|kopi|cafe|geprot|strudel|kuliner/i],
  ['dealer', /\bbyd\b|arista|euroauto|hyundai|wuling|vinfast|setrum/i],
  ['hotel', /hotel|cottage|guest house|wisma|inna|mercure|alana|tulip|santera/i],
  ['campus', /universitas|kampus|\buin\b|\bitsk\b|polinema|airlangga|\buty\b/i],
  ['health', /\brs\b|rsud|hospital|rumah sakit/i],
  ['worship', /masjid|ponpes|koperasi santri/i],
  [
    'public',
    /pemda|pemkot|balai kota|kantor|gedung|alun|\bgor\b|imigrasi|museum|siola|dishub|taman/i
  ],
  ['plnOffice', /\b(ulp|upt)\b|\bpln\b/i]
];

/** Typical share of time the machines are charging, %, before regional and power factors. */
const KIND_UTIL: Record<SiteKind, number> = {
  center: 15,
  restArea: 9,
  plnHub: 10,
  mall: 7,
  food: 8,
  dealer: 6.5,
  hotel: 4.5,
  campus: 3.5,
  health: 3.5,
  worship: 3.5,
  public: 3,
  plnOffice: 2.5,
  other: 4
};

/** More EVs per charger → busier chargers (see carsPerUnit in data/java.ts). */
const PROVINCE_FACTOR: Record<ProvinceId, number> = {
  banten: 1.5,
  dki: 1.4,
  jabar: 1.25,
  diy: 1.05,
  jatim: 1,
  jateng: 0.85
};

/** Cities with most of Jawa Timur's EV owners. */
const BUSY_CITY = /surabaya|malang|sidoarjo|gresik|batu/i;

export function siteKind(name: string): SiteKind {
  return KIND_PATTERNS.find(([, re]) => re.test(name))?.[0] ?? 'other';
}

/** Stable 0–1 value per id, so a site keeps its figures across reloads. */
function unit(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10_000) / 10_000;
}

export interface SiteInput {
  id: string;
  name: string;
  city: string;
  province: ProvinceId;
  maxKw: number;
  machines: number;
}

export interface SiteStats {
  /** Share of time the machines are charging, %. */
  utilPct: number;
  utilization: Utilization;
  /** Share of operating hours with someone waiting, %. */
  queuePct: number;
  kwhPerMonth: number;
  sessionsPerDay: number;
}

/** Thresholds shared with the Ringkasan "Keterpakaian" bands. */
export const BUSY_PCT = 18;
export const IDLE_PCT = 5;

export function siteStats(s: SiteInput): SiteStats {
  const city =
    s.province === 'jatim'
      ? BUSY_CITY.test(s.city)
        ? 1.3
        : /^kota/i.test(s.city)
          ? 0.95
          : 0.75
      : 1;
  const power = s.maxKw >= 100 ? 1.25 : s.maxKw <= 7 ? 0.6 : 1;
  const noise = 0.65 + unit(s.id) * 0.75;
  const raw = KIND_UTIL[siteKind(s.name)] * PROVINCE_FACTOR[s.province] * city * power * noise;
  const utilPct = Math.round(Math.min(38, Math.max(0.6, raw)) * 10) / 10;

  // Average power actually delivered: AC is limited by the car's onboard charger (≈11 kW),
  // DC tapers as the battery fills and most cars accept well under 100 kW.
  const ac = s.maxKw <= 22;
  const deliveredKw = ac ? Math.min(s.maxKw, 11) : Math.min(s.maxKw * 0.55, 90);
  const kwhPerMonth = Math.round((s.machines * deliveredKw * 720 * utilPct) / 100 / 10) * 10;
  const kwhPerSession = ac ? 13 : 24;
  const sessionsPerDay = Math.round((kwhPerMonth / 30 / kwhPerSession) * 10) / 10;

  const utilization: Utilization =
    utilPct >= BUSY_PCT ? 'padat' : utilPct < IDLE_PCT ? 'sepi' : 'normal';
  const queuePct =
    utilization === 'padat'
      ? Math.round(6 + (utilPct - BUSY_PCT) * 1.6)
      : Math.max(0, Math.round((utilPct - 10) * 0.6));

  return { utilPct, utilization, queuePct, kwhPerMonth, sessionsPerDay };
}
