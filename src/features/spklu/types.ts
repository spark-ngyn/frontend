// Domain types for SPARK Engine (SPKLU planning across Java; detail screens per UP3).
// lib/dataset.ts builds them from the backend's dataset (api/types.ts).

export type Recommendation = 'invest' | 'partnership' | 'optimize' | 'explore';
export type GridStatus = 'ok' | 'warn' | 'critical';
export type Utilization = 'padat' | 'normal' | 'sepi';

/** World pixels (lib/geo.ts): anchored on UP3 Surabaya Barat, one plane across Java. */
export interface MapPoint {
  x: number;
  y: number;
}

export type ProvinceId = 'banten' | 'dki' | 'jabar' | 'jateng' | 'diy' | 'jatim';

export interface Province {
  id: ProvinceId;
  name: string;
  /** Battery-electric cars (estimate). */
  evCars: number;
  /** SPKLU units of every operator (estimate). */
  units: number;
  recommendation: Recommendation;
  score: number;
  note: string;
  /** Where the name sits on the Ringkasan map. */
  labelAt: [lat: number, lng: number];
}

/** One of the kab/kota with the highest combined score. */
export interface PriorityArea {
  id: string;
  name: string;
  /** Short name for the map pill. */
  short: string;
  province: ProvinceId;
  score: number;
  recommendation: Recommendation;
  note: string;
  /** City centre. */
  at: [lat: number, lng: number];
  /** Where its numbered pill sits on the Ringkasan map (callout when apart). */
  pillAt: [lat: number, lng: number];
  pilot: boolean;
}

/** A UP3 area with detail data: candidates, feeders and a 500 m demand grid. */
export interface Region {
  id: string;
  unit: string;
  province: ProvinceId;
  box: { north: number; south: number; west: number; east: number };
  center: [lat: number, lng: number];
  /** Battery-electric cars living in the box (estimate). */
  evTotal: number;
  /** First spot the simulator opens on. */
  defaultSite: { lat: number; lng: number; label: string };
}

export interface Poi {
  id: string;
  region: string;
  name: string;
  kind: 'mal' | 'kampus' | 'kantor' | 'hotel' | 'publik';
  position: MapPoint;
  /** An SPKLU pin sits on the same spot: draw the icon beside it, not under it. */
  besideStation: boolean;
}

export interface Road {
  name: string;
  /** Typical driving speed along the road. */
  kmh: number;
  path: MapPoint[];
  /** Toll roads: only enter or leave at these gates. Empty for ordinary roads. */
  gates: MapPoint[];
}

export interface Locality {
  name: string;
  at: MapPoint;
}

/** "Belum terlayani": more than 10 minutes' drive to the nearest SPKLU. */
export interface UnservedArea {
  region: string;
  path: string;
  labelAt: MapPoint;
}

export interface MarketIndicators {
  /** Potensi demand & mobilitas */
  demand: number;
  /** Celah pasokan SPKLU */
  gap: number;
  /** Akses & karakter kawasan */
  access: number;
  /** Bukti antrean di sekitar */
  queue: number;
}

export interface InvestIndicators {
  /** Keekonomian & arus kas */
  economics: number;
  /** Kesiapan jaringan PLN */
  grid: number;
  /** Kesiapan lahan & izin */
  land: number;
  /** Kesiapan mitra */
  partner: number;
}

export type MarketKey = keyof MarketIndicators;
export type InvestKey = keyof InvestIndicators;

export interface Weights {
  market: Record<MarketKey, number>;
  invest: Record<InvestKey, number>;
}

export interface Candidate {
  id: string;
  /** UP3 area id. */
  region: string;
  name: string;
  district: string;
  note: string;
  address: string;
  coords: string;
  position: MapPoint;
  /** Existing SPKLU under review (always "Optimize") rather than a new site. */
  existing?: boolean;
  /** Indicator values 1–5 (decimals allowed). */
  market: MarketIndicators;
  invest: InvestIndicators;
  grid: GridStatus;
  feederId: string;
  evWithin10Min: number;
  capexBillion: number;
  paybackYears: number;
  plan: StationPlan;
  highlight: string;
}

export interface StationPlan {
  dc: number;
  ac: number;
  motorBoxes: number;
  landM2: number;
}

export interface ScoredCandidate extends Candidate {
  marketScore: number;
  investScore: number;
  score: number;
  recommendation: Recommendation;
  rank: number;
}

export interface ExistingStation {
  id: string;
  name: string;
  position: MapPoint;
  utilization: Utilization;
  machines: number;
  queuePct: number;
  city: string;
  province: string;
  /** Highest charger power on site, kW. */
  maxKw: number;
  /** Share of time the machines are charging, % (modelled). */
  utilPct: number;
  kwhPerMonth: number;
  sessionsPerDay: number;
  /** Placed at kecamatan level: the exact spot is not known yet. */
  approx: boolean;
  /** pln-jatim: PLN UID Jatim station list; osm: OpenStreetMap (incomplete outside Jatim). */
  source: 'pln-jatim' | 'osm';
}

export interface Feeder {
  id: string;
  region: string;
  name: string;
  substation: string;
  loadPct: number;
  capacityMw: number;
  /** 24 values, 00.00 to 23.00. */
  hourlyLoadMw: number[];
  /** Polyline on the basemap. */
  path: MapPoint[];
  labelAt: MapPoint;
}

export interface Substation {
  id: string;
  region: string;
  name: string;
  position: MapPoint;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: GridStatus;
  href: string;
  /** UP3 area the link opens in. */
  region: string;
}
