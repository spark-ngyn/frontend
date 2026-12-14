// Dummy grid per UP3 area (hand-made for the pilot, generated for the rest) and notifications;
// real SPKLU locations across Java.
import type { ExistingStation, Feeder, GridStatus, Notification, Substation } from '../types';
import { at } from '../lib/geo';
import { siteStats } from '../lib/station-model';
import { getProvince } from './java';
import { SPKLU_SITES } from './spklu-sites';
import { FEEDER_ROUTES } from './feeder-routes';
import { REGION_DATA } from './region-data';
import { PILOT_REGION_ID } from './regions';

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

const PILOT_SUBSTATIONS: Substation[] = [
  { id: 'gi-tandes', region: PILOT_REGION_ID, name: 'GI Tandes', position: at(-7.2565, 112.6837) },
  {
    id: 'gi-darmo-grande',
    region: PILOT_REGION_ID,
    name: 'GI Darmo Grande',
    position: at(-7.279, 112.688)
  },
  { id: 'gi-babatan', region: PILOT_REGION_ID, name: 'GI Babatan', position: at(-7.3045, 112.679) }
];

const PILOT_FEEDERS: Feeder[] = [
  {
    id: 'tandes',
    region: PILOT_REGION_ID,
    name: 'Tandes',
    substation: 'GI Tandes',
    loadPct: 86,
    capacityMw: 7.4,
    path: route('tandes'),
    labelAt: labelOf('tandes')
  },
  {
    id: 'lontar',
    region: PILOT_REGION_ID,
    name: 'Lontar',
    substation: 'GI Darmo Grande',
    loadPct: 78,
    capacityMw: 7.2,
    path: route('lontar'),
    labelAt: labelOf('lontar')
  },
  {
    id: 'darmo-permai',
    region: PILOT_REGION_ID,
    name: 'Darmo Permai',
    substation: 'GI Darmo Grande',
    loadPct: 66,
    capacityMw: 6.8,
    path: route('darmo-permai'),
    labelAt: labelOf('darmo-permai')
  },
  {
    id: 'citraland',
    region: PILOT_REGION_ID,
    name: 'Citraland',
    substation: 'GI Darmo Grande',
    loadPct: 57,
    capacityMw: 7.4,
    path: route('citraland'),
    labelAt: labelOf('citraland')
  },
  {
    id: 'kupang',
    region: PILOT_REGION_ID,
    name: 'Kupang',
    substation: 'GI Darmo Grande',
    loadPct: 55,
    capacityMw: 7.2,
    path: route('kupang'),
    labelAt: labelOf('kupang')
  },
  {
    id: 'wiyung',
    region: PILOT_REGION_ID,
    name: 'Wiyung',
    substation: 'GI Babatan',
    loadPct: 49,
    capacityMw: 7.0,
    path: route('wiyung'),
    labelAt: labelOf('wiyung')
  },
  {
    id: 'lidah',
    region: PILOT_REGION_ID,
    name: 'Lidah',
    substation: 'GI Babatan',
    loadPct: 42,
    capacityMw: 7.2,
    path: route('lidah'),
    labelAt: labelOf('lidah')
  },
  {
    id: 'sambikerep',
    region: PILOT_REGION_ID,
    name: 'Sambikerep',
    substation: 'GI Tandes',
    loadPct: 38,
    capacityMw: 7.6,
    path: route('sambikerep'),
    labelAt: labelOf('sambikerep')
  }
];

const latLng = ([lat, lng]: [number, number]) => at(lat, lng);

export const SUBSTATIONS: Substation[] = [
  ...PILOT_SUBSTATIONS,
  ...REGION_DATA.flatMap((r) =>
    r.substations.map((s) => ({
      id: `${r.id}-${s.id}`,
      region: r.id,
      name: s.name,
      position: at(s.lat, s.lng)
    }))
  )
];

export const FEEDERS: Feeder[] = [
  ...PILOT_FEEDERS,
  ...REGION_DATA.flatMap((r) =>
    r.feeders.map((f) => {
      const path = f.route.map(latLng);
      return {
        id: `${r.id}-${f.id}`,
        region: r.id,
        name: f.name,
        substation: r.substations.find((s) => s.id === f.substation)?.name ?? f.substation,
        loadPct: f.loadPct,
        capacityMw: f.capacityMw,
        path,
        labelAt: path.at(-1)!
      };
    })
  )
];

export const feedersIn = (region: string) => FEEDERS.filter((f) => f.region === region);
export const substationsIn = (region: string) => SUBSTATIONS.filter((s) => s.region === region);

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

/** Every known SPKLU on Java with modelled usage (lib/station-model.ts). */
export const EXISTING_STATIONS: ExistingStation[] = SPKLU_SITES.map((site) => {
  const stats = siteStats({
    id: site.id,
    name: site.name,
    city: site.city,
    province: site.province,
    maxKw: site.kw,
    machines: site.machines
  });
  return {
    id: site.id,
    name: site.name,
    position: at(site.lat, site.lng),
    machines: site.machines,
    city: site.city,
    province: getProvince(site.province).name,
    maxKw: site.kw,
    approx: site.approx,
    source: site.source,
    ...stats
  };
});

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Penyulang Tandes sudah 86%',
    body: 'UP3 Surabaya Barat. Melewati batas aman; SPKLU baru di Tandes perlu jaringan tambahan.',
    time: '2 jam lalu',
    tone: 'critical',
    href: '/dashboard/jaringan',
    region: PILOT_REGION_ID
  },
  {
    id: 'n2',
    title: 'Penyulang Lontar mendekati batas',
    body: 'UP3 Surabaya Barat. Beban 78%, sisa 0,1 MW sebelum batas aman.',
    time: '5 jam lalu',
    tone: 'warn',
    href: '/dashboard/jaringan',
    region: PILOT_REGION_ID
  },
  {
    id: 'n3',
    title: '22 kandidat dinilai ulang',
    body: 'UP3 Surabaya Barat. Peringkat lokasi bulan November sudah siap.',
    time: 'Kemarin',
    tone: 'info',
    href: '/dashboard/peringkat',
    region: PILOT_REGION_ID
  }
];

/** Header breadcrumb: Pulau Jawa › province › UP3. Detail screens use UP3 Surabaya Barat data. */
export const REGION_TREE = {
  province: 'Pulau Jawa',
  cities: [
    {
      name: 'Jawa Timur',
      units: [
        'UP3 Surabaya Barat',
        'UP3 Surabaya Selatan',
        'UP3 Surabaya Utara',
        'UP3 Sidoarjo',
        'UP3 Malang'
      ]
    },
    {
      name: 'DKI Jakarta',
      units: ['UP3 Bulungan', 'UP3 Kebon Jeruk', 'UP3 Menteng', 'UP3 Cengkareng']
    },
    { name: 'Banten', units: ['UP3 Serpong', 'UP3 Cikupa', 'UP3 Teluk Naga'] },
    { name: 'Jawa Barat', units: ['UP3 Bekasi', 'UP3 Depok', 'UP3 Bandung', 'UP3 Bogor'] },
    { name: 'Jawa Tengah', units: ['UP3 Semarang', 'UP3 Surakarta', 'UP3 Magelang'] },
    { name: 'DI Yogyakarta', units: ['UP3 Yogyakarta'] }
  ]
};
