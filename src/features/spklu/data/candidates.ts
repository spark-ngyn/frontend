// Dummy candidates per UP3 area (data per 30 Nov 2026): hand-made for UP3 Surabaya Barat,
// generated for the other areas (data/region-data.ts).
// Indicator values are derived from a target group score plus a per-site profile, so the
// default weights reproduce the scores in the Figma design and custom weights move them.
import { DEFAULT_WEIGHTS } from '../lib/scoring';
import { at, formatCoords } from '../lib/geo';
import { REGION_DATA } from './region-data';
import { PILOT_REGION_ID } from './regions';
import type {
  Candidate,
  GridStatus,
  InvestIndicators,
  InvestKey,
  MapPoint,
  MarketIndicators,
  MarketKey,
  StationPlan
} from '../types';

type Profile = [number, number, number, number];

const clamp = (v: number) => Math.min(5, Math.max(1, Math.round(v * 10) / 10));

function indicators<K extends string>(
  target: number,
  keys: K[],
  profile: Profile,
  weights: Record<K, number>
): Record<K, number> {
  const base = target / 20;
  const raw = keys.map((_, i) => base + profile[i]);
  const total = keys.reduce((s, k) => s + weights[k], 0);
  const weighted = keys.reduce((s, k, i) => s + raw[i] * weights[k], 0) / total;
  const shift = base - weighted;
  return Object.fromEntries(keys.map((k, i) => [k, clamp(raw[i] + shift)])) as Record<K, number>;
}

interface Seed {
  id: string;
  region?: string;
  name: string;
  district: string;
  note: string;
  address: string;
  position: MapPoint;
  market: number;
  invest: number;
  marketProfile?: Profile;
  investProfile?: Profile;
  grid: GridStatus;
  feederId: string;
  ev: number;
  capex: number;
  payback: number;
  plan: StationPlan;
  highlight: string;
  existing?: boolean;
  evidence?: Partial<Candidate['evidence']>;
}

const MARKET_KEYS: MarketKey[] = ['demand', 'gap', 'access', 'queue'];
const INVEST_KEYS: InvestKey[] = ['economics', 'grid', 'land', 'partner'];

function build(s: Seed): Candidate {
  const market = indicators(
    s.market,
    MARKET_KEYS,
    s.marketProfile ?? [0.3, 0, -0.2, -0.3],
    DEFAULT_WEIGHTS.market
  ) as unknown as MarketIndicators;
  const invest = indicators(
    s.invest,
    INVEST_KEYS,
    s.investProfile ?? [-0.1, 0.4, 0, -0.6],
    DEFAULT_WEIGHTS.invest
  ) as unknown as InvestIndicators;
  return {
    id: s.id,
    region: s.region ?? PILOT_REGION_ID,
    name: s.name,
    district: s.district,
    note: s.note,
    address: s.address,
    coords: formatCoords(s.position),
    position: s.position,
    existing: s.existing,
    market,
    invest,
    grid: s.grid,
    feederId: s.feederId,
    evWithin10Min: s.ev,
    capexBillion: s.capex,
    paybackYears: s.payback,
    plan: s.plan,
    highlight: s.highlight,
    evidence: {
      demand: `${s.ev.toLocaleString('id-ID')} mobil listrik ≤10 mnt`,
      gap: 'SPKLU terdekat 2–4 km',
      access: 'Dekat jalan utama',
      queue: 'Antrean sekitar belum terpantau',
      economics: `Balik modal ${s.payback.toLocaleString('id-ID')} tahun`,
      grid:
        s.grid === 'ok'
          ? 'Penyulang longgar'
          : s.grid === 'warn'
            ? 'Perlu tambah trafo'
            : 'Perlu gardu baru',
      land: `±${s.plan.landM2} m² dibutuhkan`,
      partner: 'Belum ada mitra',
      ...s.evidence
    }
  };
}

const SEEDS: Seed[] = [
  {
    id: 'citraland-barat',
    name: 'Citraland Barat',
    district: 'Sambikerep',
    note: 'lahan kosong dekat JLLB',
    address: 'Jl. Raya Citraland, Lidah Kulon, Sambikerep',
    position: at(-7.2885, 112.6345),
    market: 86,
    invest: 81,
    marketProfile: [0.3, -0.05, -0.1, -0.1],
    investProfile: [-0.05, 0.85, -0.1, -0.85],
    grid: 'ok',
    feederId: 'citraland',
    ev: 680,
    capex: 2.5,
    payback: 3.6,
    plan: { dc: 4, ac: 1, motorBoxes: 1, landM2: 425 },
    highlight: 'Permintaan tinggi, pesaing jauh, jaringan longgar.',
    evidence: {
      demand: '1.240 mobil listrik ≤10 mnt · 18 rb kendaraan/hari (JLLB)',
      gap: 'Terdekat 2,9 km, sering penuh',
      access: 'Dekat jalan utama & perumahan atas',
      queue: 'Pakuwon Mall antre 41% waktu',
      economics: 'Balik modal 3,6 th',
      grid: 'Penyulang longgar · JTM 120 m',
      land: '±600 m² · HGB pengembang',
      partner: 'Belum ada · tidak wajib'
    }
  },
  {
    id: 'lidah-wetan',
    name: 'Lidah Wetan',
    district: 'Lakarsantri',
    note: 'dekat kampus UNESA',
    address: 'Jl. Lidah Wetan, Lakarsantri',
    position: at(-7.3035, 112.666),
    market: 80,
    invest: 78,
    grid: 'ok',
    feederId: 'lidah',
    ev: 540,
    capex: 2.5,
    payback: 4.8,
    plan: { dc: 3, ac: 2, motorBoxes: 2, landM2: 380 },
    highlight: 'Banyak pemilik EV di kampus, lahan murah.'
  },
  {
    id: 'raya-lontar',
    name: 'Jl. Raya Lontar',
    district: 'Sambikerep',
    note: 'kawasan ruko & kafe',
    address: 'Jl. Raya Lontar, Sambikerep',
    position: at(-7.2842, 112.6696),
    market: 88,
    invest: 64,
    marketProfile: [0.4, 0.1, -0.2, -0.5],
    investProfile: [0.1, -0.4, -0.3, 0.6],
    grid: 'warn',
    feederId: 'lontar',
    ev: 780,
    capex: 3.6,
    payback: 5.1,
    plan: { dc: 4, ac: 2, motorBoxes: 1, landM2: 460 },
    highlight: 'Pasar terbesar, tapi lahan & jaringan perlu mitra.'
  },
  {
    id: 'wiyung-selatan',
    name: 'Wiyung Selatan',
    district: 'Wiyung',
    note: 'minimarket & perumahan',
    address: 'Jl. Raya Wiyung, Wiyung',
    position: at(-7.315, 112.688),
    market: 76,
    invest: 68,
    grid: 'ok',
    feederId: 'wiyung',
    ev: 470,
    capex: 1.8,
    payback: 5.6,
    plan: { dc: 2, ac: 2, motorBoxes: 1, landM2: 260 },
    highlight: 'Permintaan stabil, mitra minimarket siap.'
  },
  {
    id: 'tandes-utara',
    name: 'Tandes Utara',
    district: 'Tandes',
    note: 'rest area pintu tol',
    address: 'Rest area Tol Surabaya–Gresik, Tandes',
    position: at(-7.247, 112.676),
    market: 75,
    invest: 66,
    grid: 'warn',
    feederId: 'tandes',
    ev: 400,
    capex: 2.9,
    payback: 5.9,
    plan: { dc: 4, ac: 0, motorBoxes: 0, landM2: 320 },
    highlight: 'Arus tol tinggi, penyulang Tandes sudah 86%.'
  },
  {
    id: 'gwalk-citraland',
    name: 'SPKLU Gwalk Citraland',
    district: 'Eksisting',
    note: 'antre 41% waktu',
    address: 'Gwalk, Citraland',
    position: at(-7.29083, 112.65448),
    existing: true,
    market: 72,
    invest: 62,
    grid: 'warn',
    feederId: 'citraland',
    ev: 720,
    capex: 0.9,
    payback: 3.4,
    plan: { dc: 4, ac: 0, motorBoxes: 0, landM2: 160 },
    highlight: 'Sering antre, tambah 2 mesin DC.'
  },
  {
    id: 'sambikerep-tengah',
    name: 'Sambikerep Tengah',
    district: 'Sambikerep',
    note: 'perumahan baru',
    address: 'Jl. Sambikerep Indah, Sambikerep',
    position: at(-7.2777, 112.6621),
    market: 62,
    invest: 70,
    grid: 'ok',
    feederId: 'sambikerep',
    ev: 300,
    capex: 1.6,
    payback: 7.2,
    plan: { dc: 2, ac: 1, motorBoxes: 1, landM2: 240 },
    highlight: 'Perumahan tumbuh, permintaan belum terbukti.'
  },
  {
    id: 'benowo',
    name: 'Benowo',
    district: 'Benowo',
    note: 'dekat Stadion GBT',
    address: 'Jl. Raya Benowo, Benowo',
    position: at(-7.2339, 112.6153),
    market: 56,
    invest: 60,
    grid: 'critical',
    feederId: 'sambikerep',
    ev: 210,
    capex: 2.2,
    payback: 9.4,
    plan: { dc: 2, ac: 2, motorBoxes: 2, landM2: 300 },
    highlight: 'Ramai saat acara stadion saja.'
  },
  {
    id: 'darmo-permai',
    name: 'Darmo Permai',
    district: 'Sukomanunggal',
    note: 'ruko & sekolah',
    address: 'Jl. Raya Darmo Permai, Sukomanunggal',
    position: at(-7.2843, 112.6927),
    market: 74,
    invest: 74,
    grid: 'ok',
    feederId: 'darmo-permai',
    ev: 500,
    capex: 2.1,
    payback: 4.9,
    plan: { dc: 3, ac: 1, motorBoxes: 1, landM2: 340 },
    highlight: 'Permintaan & jaringan seimbang.'
  },
  {
    id: 'citraland-utara',
    name: 'Citraland Utara',
    district: 'Sambikerep',
    note: 'kawasan ruko & kuliner',
    address: 'Jl. Citraland Utara',
    position: at(-7.2805, 112.659),
    market: 72,
    invest: 73,
    grid: 'ok',
    feederId: 'citraland',
    ev: 460,
    capex: 1.9,
    payback: 5.2,
    plan: { dc: 2, ac: 2, motorBoxes: 1, landM2: 280 },
    highlight: 'Ramai malam, lahan parkir tersedia.'
  },
  {
    id: 'transmart-dukuh-kupang',
    name: 'SPKLU Transmart Dukuh Kupang',
    district: 'Eksisting',
    note: 'mesin AC sering kosong',
    address: 'Transmart, Jl. Dukuh Kupang',
    position: at(-7.28032, 112.70837),
    existing: true,
    market: 66,
    invest: 70,
    grid: 'ok',
    feederId: 'darmo-permai',
    ev: 420,
    capex: 0.6,
    payback: 4.1,
    plan: { dc: 2, ac: 2, motorBoxes: 0, landM2: 160 },
    highlight: 'Ganti mesin AC dengan DC 50 kW.'
  },
  {
    id: 'sukomanunggal',
    name: 'Sukomanunggal',
    district: 'Sukomanunggal',
    note: 'kantor & pergudangan',
    address: 'Jl. Raya Sukomanunggal',
    position: at(-7.2685, 112.701),
    market: 73,
    invest: 62,
    grid: 'warn',
    feederId: 'kupang',
    ev: 380,
    capex: 2.4,
    payback: 6.1,
    plan: { dc: 3, ac: 1, motorBoxes: 0, landM2: 300 },
    highlight: 'Armada kantor, butuh mitra pemilik lahan.'
  },
  {
    id: 'lakarsantri',
    name: 'Lakarsantri',
    district: 'Lakarsantri',
    note: 'dekat Waduk Sepat',
    address: 'Jl. Raya Lakarsantri',
    position: at(-7.3053, 112.6468),
    market: 58,
    invest: 66,
    grid: 'ok',
    feederId: 'lidah',
    ev: 230,
    capex: 1.5,
    payback: 7.8,
    plan: { dc: 1, ac: 2, motorBoxes: 1, landM2: 200 },
    highlight: 'Lahan murah, permintaan masih kecil.'
  },
  {
    id: 'asemrowo',
    name: 'Asemrowo',
    district: 'Asemrowo',
    note: 'pergudangan & logistik',
    address: 'Jl. Raya Asemrowo',
    position: at(-7.2417, 112.6888),
    market: 71,
    invest: 58,
    grid: 'critical',
    feederId: 'tandes',
    ev: 290,
    capex: 2.8,
    payback: 6.8,
    plan: { dc: 4, ac: 0, motorBoxes: 0, landM2: 340 },
    highlight: 'Armada logistik listrik, perlu gardu baru.'
  },
  {
    id: 'kupang-indah',
    name: 'Kupang Indah',
    district: 'Dukuh Pakis',
    note: 'perumahan elite',
    address: 'Jl. Kupang Indah, Dukuh Pakis',
    position: at(-7.2789, 112.7055),
    market: 78,
    invest: 72,
    grid: 'ok',
    feederId: 'kupang',
    ev: 560,
    capex: 2.2,
    payback: 4.6,
    plan: { dc: 3, ac: 2, motorBoxes: 0, landM2: 320 },
    highlight: 'Pemilik EV padat, garasi rumah terbatas.'
  },
  {
    id: 'menganti',
    name: 'Jl. Raya Menganti',
    district: 'Wiyung',
    note: 'jalur keluar kota',
    address: 'Jl. Raya Menganti, Wiyung',
    position: at(-7.3118, 112.672),
    market: 70,
    invest: 64,
    grid: 'warn',
    feederId: 'wiyung',
    ev: 250,
    capex: 2.0,
    payback: 6.4,
    plan: { dc: 2, ac: 1, motorBoxes: 2, landM2: 260 },
    highlight: 'Jalur komuter Gresik, cocok dengan SPBU mitra.'
  },
  {
    id: 'pakal',
    name: 'Pakal',
    district: 'Pakal',
    note: 'kawasan industri',
    address: 'Jl. Raya Pakal',
    position: at(-7.2258, 112.6158),
    market: 52,
    invest: 58,
    grid: 'critical',
    feederId: 'sambikerep',
    ev: 120,
    capex: 2.4,
    payback: 10.2,
    plan: { dc: 2, ac: 0, motorBoxes: 2, landM2: 220 },
    highlight: 'Data permintaan belum cukup.'
  },
  {
    id: 'spklu-tandes',
    name: 'SPKLU PLN ULP Tandes',
    district: 'Eksisting',
    note: 'utilisasi 8%',
    address: 'Kantor ULP Tandes',
    position: at(-7.2551, 112.674),
    existing: true,
    market: 60,
    invest: 66,
    grid: 'warn',
    feederId: 'tandes',
    ev: 260,
    capex: 0.4,
    payback: 6.0,
    plan: { dc: 1, ac: 1, motorBoxes: 0, landM2: 120 },
    highlight: 'Sepi, perlu papan petunjuk & promo.'
  },
  {
    id: 'sambikerep-barat',
    name: 'Sambikerep Barat',
    district: 'Sambikerep',
    note: 'perumahan menengah',
    address: 'Jl. Sambikerep Barat',
    position: at(-7.276, 112.645),
    market: 71,
    invest: 74,
    grid: 'ok',
    feederId: 'sambikerep',
    ev: 350,
    capex: 1.7,
    payback: 5.4,
    plan: { dc: 2, ac: 2, motorBoxes: 1, landM2: 260 },
    highlight: 'Jaringan longgar, tanah milik pemkot.'
  },
  {
    id: 'pintu-tol-benowo',
    name: 'Pintu Tol Benowo',
    district: 'Benowo',
    note: 'akses tol',
    address: 'Gerbang Tol Benowo',
    position: at(-7.2405, 112.638),
    market: 74,
    invest: 62,
    grid: 'warn',
    feederId: 'sambikerep',
    ev: 310,
    capex: 2.6,
    payback: 6.3,
    plan: { dc: 4, ac: 0, motorBoxes: 0, landM2: 300 },
    highlight: 'Arus tol ramai, lahan milik BUJT.'
  },
  {
    id: 'spklu-darmo',
    name: 'SPKLU Gringging Lombok',
    district: 'Eksisting',
    note: 'antre jam makan malam',
    address: 'Resto Gringging Lombok, Darmo Permai',
    position: at(-7.2843, 112.69271),
    existing: true,
    market: 70,
    invest: 68,
    grid: 'ok',
    feederId: 'darmo-permai',
    ev: 480,
    capex: 0.7,
    payback: 3.9,
    plan: { dc: 2, ac: 1, motorBoxes: 0, landM2: 140 },
    highlight: 'Tambah 1 DC & jadwal promo malam.'
  },
  {
    id: 'babatan',
    name: 'Babatan',
    district: 'Wiyung',
    note: 'dekat GI Babatan',
    address: 'Jl. Babatan, Wiyung',
    position: at(-7.3021, 112.6811),
    market: 54,
    invest: 74,
    grid: 'ok',
    feederId: 'wiyung',
    ev: 180,
    capex: 1.4,
    payback: 8.6,
    plan: { dc: 1, ac: 2, motorBoxes: 1, landM2: 180 },
    highlight: 'Jaringan siap, pasarnya belum.'
  }
];

const REGION_SEEDS: Seed[] = REGION_DATA.flatMap((r) =>
  r.candidates.map(({ lat, lng, ...c }) => ({
    ...c,
    id: `${r.id}-${c.id}`,
    region: r.id,
    feederId: `${r.id}-${c.feederId}`,
    position: at(lat, lng)
  }))
);

export const CANDIDATES: Candidate[] = [...SEEDS, ...REGION_SEEDS].map(build);

export function getCandidate(id: string) {
  return CANDIDATES.find((c) => c.id === id);
}
