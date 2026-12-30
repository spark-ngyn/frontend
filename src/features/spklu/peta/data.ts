// Layer switches and labels for "Peta potensi".
import { kmToPx } from '../lib/geo';
import type { Poi } from '../types';

export type LayerKey =
  | 'demand'
  | 'poi'
  | 'existing'
  | 'unserved'
  | 'feeders'
  | 'candidates'
  | 'reach';

export interface LayerDef {
  key: LayerKey;
  label: string;
  hint: string;
}

export const LAYER_SECTIONS: { title: string; layers: LayerDef[] }[] = [
  {
    title: 'Permintaan',
    layers: [
      { key: 'demand', label: 'Pemilik mobil listrik', hint: 'Makin biru, makin banyak' },
      { key: 'poi', label: 'Tempat ramai', hint: 'Mal, kampus, kantor, hotel' }
    ]
  },
  {
    title: 'Pasokan',
    layers: [
      {
        key: 'existing',
        label: 'SPKLU yang sudah ada',
        hint: 'Seluruh Jawa, perkecil peta untuk melihat'
      },
      { key: 'unserved', label: 'Area belum terlayani', hint: 'Lebih dari 10 menit ke SPKLU' }
    ]
  },
  {
    title: 'Jaringan & analisis',
    layers: [
      { key: 'feeders', label: 'Jalur penyulang', hint: 'Warna = tingkat beban' },
      { key: 'candidates', label: 'Kandidat lokasi', hint: 'Titik usulan beserta skornya' },
      { key: 'reach', label: 'Jangkauan berkendara', hint: 'Area 5, 10, 15 menit' }
    ]
  }
];

export const DEFAULT_LAYERS: Record<LayerKey, boolean> = {
  demand: true,
  poi: true,
  existing: true,
  unserved: false,
  feeders: false,
  candidates: true,
  reach: false
};

/** Demand level (1–5) in words. */
export const DEMAND_LABEL = ['', 'Sangat sedikit', 'Sedikit', 'Sedang', 'Padat', 'Sangat padat'];

export const POI_KIND_LABEL: Record<Poi['kind'], string> = {
  mal: 'Mal',
  kampus: 'Kampus',
  kantor: 'Kantor',
  hotel: 'Hotel',
  publik: 'Tempat umum'
};

/**
 * Drive-time rings (5, 10, 15 min) as straight-line radii: ±14 km/h door to door in
 * Surabaya traffic, so 10 minutes ≈ 2,4 km.
 */
export const REACH_RINGS = [5, 10, 15].map((minutes) => ({
  minutes,
  r: kmToPx((minutes / 60) * 14.4)
}));
