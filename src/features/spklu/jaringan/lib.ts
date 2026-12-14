// Derived numbers for the "Jaringan & beban penyulang" screen. Pure functions over the dummy
// grid data, so the swap to a real backend only changes where FEEDERS comes from.
import {
  FEEDERS,
  SAFE_LOAD_PCT,
  feedersIn,
  feederHeadroomMw,
  feederStatus,
  hourlyLoad
} from '../data/network';
import { formatNumber } from '../lib/format';
import type { Feeder, GridStatus, ScoredCandidate } from '../types';

/** One fast-charging SPKLU (≈4 × 50 kW DC + AC) counted as 0.25 MW of headroom. */
export const FAST_STATION_MW = 0.25;
/** Planned station load when a feeder has no candidate: DC ≈ 120 kW, AC ≈ 11 kW each. */
const DC_MW = 0.12;
const AC_MW = 0.011;
const FALLBACK_STATION_MW = 0.5;

export const STATUS_META: Record<
  GridStatus,
  { label: string; range: string; stroke: string; tile: string; tileText: string }
> = {
  ok: {
    label: 'Aman',
    range: 'di bawah 60%',
    stroke: 'var(--status-ok)',
    tile: 'bg-status-ok-bg',
    tileText: 'text-status-ok-text'
  },
  warn: {
    label: 'Waspada',
    range: '60–80%',
    stroke: 'var(--status-warn)',
    tile: 'bg-status-warn-bg',
    tileText: 'text-status-warn-text'
  },
  critical: {
    label: 'Penuh',
    range: 'di atas 80%',
    stroke: 'var(--status-critical)',
    tile: 'bg-status-critical-bg',
    tileText: 'text-status-critical-text'
  }
};

/** One UP3 area's feeders, fullest first. */
export const feedersByLoad = (region: string) =>
  feedersIn(region).toSorted((a, b) => b.loadPct - a.loadPct);

export function stationsThatFit(f: Feeder) {
  return Math.floor(feederHeadroomMw(f) / FAST_STATION_MW + 1e-9);
}

export function safeMw(f: Feeder) {
  return (SAFE_LOAD_PCT / 100) * f.capacityMw;
}

export function feederNote(f: Feeder): { text: string; tone: 'critical' | 'warn' | 'muted' } {
  const status = feederStatus(f.loadPct);
  const left = `sisa ${formatNumber(feederHeadroomMw(f), 1)} MW`;
  if (status === 'critical') return { text: 'Sudah melewati batas aman', tone: 'critical' };
  const n = stationsThatFit(f);
  if (n < 1) return { text: `Belum muat SPKLU baru tanpa perluasan · ${left}`, tone: 'warn' };
  return { text: `Masih muat ±${n} SPKLU fast charging · ${left}`, tone: 'muted' };
}

/** Best-ranked new candidate on this feeder (follows the scoring weights). */
export function plannedStation(f: Feeder, ranked: ScoredCandidate[]) {
  return ranked.find((c) => c.feederId === f.id && !c.existing);
}

/** Charging load a new station adds per hour: some daytime use, a strong evening peak. */
export function stationLoad(peakMw: number): number[] {
  return Array.from({ length: 24 }, (_, h) => {
    const day = Math.exp(-((h - 12.5) ** 2) / 14) * 0.5;
    const evening = Math.exp(-((h - 19) ** 2) / 5);
    return Math.round(peakMw * Math.min(1, 0.06 + day + evening) * 100) / 100;
  });
}

export interface HourPoint {
  hour: number;
  load: number;
  added: number;
  total: number;
}

export interface DailyLoad {
  hours: HourPoint[];
  safe: number;
  peak: HourPoint;
  peakAfter: HourPoint;
  /** Hours where load + new station is above the safe line. */
  overHours: number[];
  stationMw: number;
  stationName: string | null;
}

export function dailyLoad(f: Feeder, ranked: ScoredCandidate[]): DailyLoad {
  const station = plannedStation(f, ranked);
  const stationMw = station
    ? station.plan.dc * DC_MW + station.plan.ac * AC_MW
    : FALLBACK_STATION_MW;
  const base = hourlyLoad(f);
  const extra = stationLoad(stationMw);
  const hours = base.map((load, hour) => ({
    hour,
    load,
    added: extra[hour],
    total: Math.round((load + extra[hour]) * 100) / 100
  }));
  const safe = safeMw(f);
  const peak = hours.reduce((m, p) => (p.load > m.load ? p : m));
  const peakAfter = hours.reduce((m, p) => (p.total > m.total ? p : m));
  return {
    hours,
    safe,
    peak,
    peakAfter,
    overHours: hours.filter((p) => p.total > safe).map((p) => p.hour),
    stationMw,
    stationName: station?.name ?? null
  };
}

export const pctOf = (mw: number, f: Feeder) => Math.round((mw / f.capacityMw) * 100);

export const hourLabel = (h: number) => `${String(h).padStart(2, '0')}.00`;

/** "18–21" for 18, 19, 20 (end is the hour the overload stops). */
export function hourRange(hours: number[]) {
  if (hours.length === 0) return '';
  return `${hours[0]}–${hours[hours.length - 1] + 1}`;
}

const TRAFO_KVA = [400, 630, 1000, 1600];

export function suggestion(f: Feeder, d: DailyLoad, name: string): string {
  const status = feederStatus(f.loadPct);
  if (status === 'critical') {
    const sibling = FEEDERS.filter(
      (o) => o.region === f.region && o.substation === f.substation && o.id !== f.id
    ).toSorted((a, b) => feederHeadroomMw(b) - feederHeadroomMw(a))[0];
    return sibling
      ? `Saran: penyulang ini sudah penuh. Pindahkan sebagian beban ke penyulang ${sibling.name} (sisa ${formatNumber(feederHeadroomMw(sibling), 1)} MW) atau tambah penyulang baru sebelum membangun.`
      : 'Saran: penyulang ini sudah penuh. Tambah penyulang baru sebelum membangun SPKLU.';
  }
  if (d.overHours.length > 0) {
    const overflowKva = ((d.peakAfter.total - d.safe) * 1000 * 1.5) / 0.9;
    const kva = TRAFO_KVA.find((k) => k >= overflowKva) ?? TRAFO_KVA[TRAFO_KVA.length - 1];
    return `Saran: batasi daya pengisian jam ${hourRange(d.overHours)}, atau tambah trafo ${formatNumber(kva)} kVA sebelum membangun.`;
  }
  const left = d.safe - d.peakAfter.total;
  return `Aman dibangun: setelah SPKLU ${name} beroperasi, puncak masih di bawah batas dengan sisa ${formatNumber(left, 1)} MW.`;
}

const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function buildCsv(feeders: Feeder[]) {
  const head = [
    'id',
    'penyulang',
    'gardu_induk',
    'beban_persen',
    'kapasitas_mw',
    'sisa_sampai_80_mw',
    'status',
    ...Array.from({ length: 24 }, (_, h) => `beban_${hourLabel(h)}_mw`)
  ];
  const rows = feeders.map((f) => [
    f.id,
    f.name,
    f.substation,
    String(f.loadPct),
    f.capacityMw.toFixed(2),
    feederHeadroomMw(f).toFixed(2),
    STATUS_META[feederStatus(f.loadPct)].label,
    ...hourlyLoad(f).map((v) => v.toFixed(2))
  ]);
  return [head, ...rows].map((r) => r.map(quote).join(',')).join('\n');
}
