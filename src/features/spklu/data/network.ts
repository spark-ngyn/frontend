// Dummy grid, existing stations and notifications for UP3 Surabaya Barat.
import type {
  ExistingStation,
  Feeder,
  GridStatus,
  Notification,
  PriorityRegion,
  Substation
} from '../types';
import { at } from '../lib/geo';
import { FEEDER_ROUTES } from './feeder-routes';

export const SAFE_LOAD_PCT = 80;

const route = (id: string) => FEEDER_ROUTES[id].map(([lat, lng]) => at(lat, lng));
/** Label sits on the far end of the run, where the feeder's customers are. */
const labelOf = (id: string) => route(id).at(-1)!;

export function feederStatus(loadPct: number): GridStatus {
  if (loadPct > SAFE_LOAD_PCT) return 'critical';
  if (loadPct >= 60) return 'warn';
  return 'ok';
}

/** MW left before the 80% safe line. */
export function feederHeadroomMw(f: Feeder) {
  return Math.max(0, ((SAFE_LOAD_PCT - f.loadPct) / 100) * f.capacityMw);
}

export const SUBSTATIONS: Substation[] = [
  { id: 'gi-tandes', name: 'GI Tandes', position: at(-7.2565, 112.6837) },
  { id: 'gi-darmo-grande', name: 'GI Darmo Grande', position: at(-7.279, 112.688) },
  { id: 'gi-babatan', name: 'GI Babatan', position: at(-7.3045, 112.679) }
];

export const FEEDERS: Feeder[] = [
  {
    id: 'tandes',
    name: 'Tandes',
    substation: 'GI Tandes',
    loadPct: 86,
    capacityMw: 7.4,
    path: route('tandes'),
    labelAt: labelOf('tandes')
  },
  {
    id: 'lontar',
    name: 'Lontar',
    substation: 'GI Darmo Grande',
    loadPct: 78,
    capacityMw: 7.2,
    path: route('lontar'),
    labelAt: labelOf('lontar')
  },
  {
    id: 'darmo-permai',
    name: 'Darmo Permai',
    substation: 'GI Darmo Grande',
    loadPct: 66,
    capacityMw: 6.8,
    path: route('darmo-permai'),
    labelAt: labelOf('darmo-permai')
  },
  {
    id: 'citraland',
    name: 'Citraland',
    substation: 'GI Darmo Grande',
    loadPct: 57,
    capacityMw: 7.4,
    path: route('citraland'),
    labelAt: labelOf('citraland')
  },
  {
    id: 'kupang',
    name: 'Kupang',
    substation: 'GI Darmo Grande',
    loadPct: 55,
    capacityMw: 7.2,
    path: route('kupang'),
    labelAt: labelOf('kupang')
  },
  {
    id: 'wiyung',
    name: 'Wiyung',
    substation: 'GI Babatan',
    loadPct: 49,
    capacityMw: 7.0,
    path: route('wiyung'),
    labelAt: labelOf('wiyung')
  },
  {
    id: 'lidah',
    name: 'Lidah',
    substation: 'GI Babatan',
    loadPct: 42,
    capacityMw: 7.2,
    path: route('lidah'),
    labelAt: labelOf('lidah')
  },
  {
    id: 'sambikerep',
    name: 'Sambikerep',
    substation: 'GI Tandes',
    loadPct: 38,
    capacityMw: 7.6,
    path: route('sambikerep'),
    labelAt: labelOf('sambikerep')
  }
];

export function getFeeder(id: string) {
  return FEEDERS.find((f) => f.id === id);
}

/** 24 hourly loads (MW) with an evening peak; deterministic per feeder. */
export function hourlyLoad(f: Feeder): number[] {
  const peak = (f.loadPct / 100) * f.capacityMw;
  const seed = f.id.length;
  return Array.from({ length: 24 }, (_, h) => {
    const evening = Math.exp(-((h - 19) ** 2) / 10);
    const day = Math.exp(-((h - 12) ** 2) / 18) * 0.25;
    const base = 0.62 + 0.04 * Math.sin(h + seed);
    return Math.round(peak * Math.min(1, base + evening * 0.38 + day) * 100) / 100;
  });
}

export const EXISTING_STATIONS: ExistingStation[] = [
  {
    id: 'pakuwon-mall',
    name: 'Pakuwon Mall',
    position: at(-7.28906, 112.67561),
    utilization: 'padat',
    machines: 4,
    queuePct: 41
  },
  {
    id: 'lontar',
    name: 'Lontar',
    position: at(-7.2842, 112.6696),
    utilization: 'normal',
    machines: 2,
    queuePct: 12
  },
  {
    id: 'citraland',
    name: 'Citraland',
    position: at(-7.2871, 112.6404),
    utilization: 'normal',
    machines: 2,
    queuePct: 18
  },
  {
    id: 'spbu-lidah',
    name: 'SPBU Lidah',
    position: at(-7.2997, 112.6555),
    utilization: 'normal',
    machines: 2,
    queuePct: 9
  },
  {
    id: 'wiyung',
    name: 'Wiyung',
    position: at(-7.311, 112.6895),
    utilization: 'sepi',
    machines: 2,
    queuePct: 2
  },
  {
    id: 'tandes',
    name: 'ULP Tandes',
    position: at(-7.2551, 112.674),
    utilization: 'sepi',
    machines: 2,
    queuePct: 3
  },
  {
    id: 'ciputra-world',
    name: 'Ciputra World',
    position: at(-7.293, 112.7198),
    utilization: 'normal',
    machines: 4,
    queuePct: 14
  },
  {
    id: 'darmo-satelit',
    name: 'Darmo Satelit',
    position: at(-7.2839, 112.7008),
    utilization: 'padat',
    machines: 3,
    queuePct: 33
  }
];

export const PRIORITY_REGIONS: PriorityRegion[] = [
  {
    id: 'up3-surabaya-barat',
    name: 'UP3 Surabaya Barat',
    score: 89,
    recommendation: 'invest',
    note: 'Banyak pemilik EV, SPKLU masih sedikit'
  },
  {
    id: 'up3-sidoarjo',
    name: 'Sidoarjo',
    score: 85,
    recommendation: 'partnership',
    note: 'Lalu lintas padat, mal siap bermitra'
  },
  {
    id: 'up3-gresik',
    name: 'Gresik',
    score: 81,
    recommendation: 'invest',
    note: 'Industri tumbuh, jaringan longgar'
  },
  {
    id: 'up3-malang',
    name: 'Malang',
    score: 76,
    recommendation: 'optimize',
    note: '9 SPKLU sering antre'
  },
  {
    id: 'up3-banyuwangi',
    name: 'Banyuwangi',
    score: 72,
    recommendation: 'partnership',
    note: 'Jalur wisata ke Bali'
  }
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Penyulang Tandes sudah 86%',
    body: 'Melewati batas aman. SPKLU baru di Tandes perlu jaringan tambahan.',
    time: '2 jam lalu',
    tone: 'critical',
    href: '/dashboard/jaringan'
  },
  {
    id: 'n2',
    title: 'Penyulang Lontar mendekati batas',
    body: 'Beban 78%, sisa 0,1 MW sebelum batas aman.',
    time: '5 jam lalu',
    tone: 'warn',
    href: '/dashboard/jaringan'
  },
  {
    id: 'n3',
    title: '22 kandidat dinilai ulang',
    body: 'Peringkat lokasi bulan November sudah siap.',
    time: 'Kemarin',
    tone: 'info',
    href: '/dashboard/peringkat'
  }
];

export const REGION_TREE = {
  province: 'Jawa Timur',
  cities: [
    {
      name: 'Kota Surabaya',
      units: ['UP3 Surabaya Barat', 'UP3 Surabaya Utara', 'UP3 Surabaya Selatan']
    },
    { name: 'Kab. Sidoarjo', units: ['UP3 Sidoarjo'] },
    { name: 'Kab. Gresik', units: ['UP3 Gresik'] },
    { name: 'Kota Malang', units: ['UP3 Malang'] }
  ]
};
