import { REC_META } from '../components/badges';
import { formatNumber } from '../lib/format';
import type { Recommendation, ScoredCandidate } from '../types';

export const REC_ORDER: Recommendation[] = ['invest', 'partnership', 'optimize', 'explore'];

export const REC_TEXT: Record<Recommendation, string> = {
  invest: 'text-rec-invest-text',
  partnership: 'text-rec-partner-text',
  optimize: 'text-rec-optimize-text',
  explore: 'text-rec-explore-text'
};

/** Rows shown before "Tampilkan semua". */
export const COLLAPSED_ROWS = 8;

export function detailHref(id: string) {
  return `/dashboard/peringkat/${id}`;
}

/** Shorter name for tight spots (matrix labels): "Jl. Raya Lontar" → "Lontar". */
export function shortName(name: string) {
  return name
    .replace(/^Jl\. Raya /, '')
    .replace(/^SPKLU /, '')
    .replace(/ Selatan$/, ' Sel.');
}

/** "Sambikerep · lahan kosong dekat JLLB" */
export function subtitle(c: ScoredCandidate) {
  return `${c.district} · ${c.note}`;
}

/** Payback colour: green under 5 years, neutral to 7, red beyond. */
export function paybackTone(years: number) {
  if (years < 5) return 'text-status-ok-text';
  if (years < 7) return 'text-text-primary';
  return 'text-status-critical-text';
}

export function countByRec(list: ScoredCandidate[]) {
  const counts: Record<Recommendation, number> = {
    invest: 0,
    partnership: 0,
    optimize: 0,
    explore: 0
  };
  for (const c of list) counts[c.recommendation] += 1;
  return counts;
}

export function describeRanking(list: ScoredCandidate[]) {
  const counts = countByRec(list);
  return `${list.length} kandidat dinilai bulan ini. ${counts.invest} siap dibangun PLN, ${counts.partnership} lebih cocok lewat mitra.`;
}

function csvCell(v: string | number) {
  const s = String(v);
  return /[;"\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}

/** Semicolon CSV (Excel id-ID uses the comma as decimal separator). */
export function rankingCsv(list: ScoredCandidate[]) {
  const header = [
    'Peringkat',
    'Lokasi',
    'Kecamatan',
    'Keterangan',
    'Skor total',
    'Daya tarik pasar',
    'Kesiapan investasi',
    'Kesiapan jaringan',
    'Balik modal moderat (tahun)',
    'Modal (Rp miliar)',
    'Mobil listrik dalam 10 menit',
    'Rekomendasi'
  ];
  const grid = { ok: 'Siap disambung', warn: 'Perlu tambah trafo', critical: 'Perlu gardu baru' };
  const rows = list.map((c) => [
    c.rank,
    c.name,
    c.district,
    c.note,
    c.score,
    c.marketScore,
    c.investScore,
    grid[c.grid],
    formatNumber(c.paybackYears, 1),
    formatNumber(c.capexBillion, 1),
    c.evWithin10Min,
    REC_META[c.recommendation].label
  ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');
}

export function downloadText(filename: string, text: string, type = 'text/csv;charset=utf-8') {
  // BOM so Excel opens UTF-8 (m², –) correctly
  const blob = new Blob(['﻿', text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
