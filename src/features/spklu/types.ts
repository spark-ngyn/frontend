// Domain types for SPARK Engine (SPKLU planning across Java; detail screens per UP3).
// Dummy data only for now; shapes are meant to survive the swap to a real backend.

export type Recommendation = 'invest' | 'partnership' | 'optimize' | 'explore';
export type GridStatus = 'ok' | 'warn' | 'critical';
export type Utilization = 'padat' | 'normal' | 'sepi';

/** World pixels (lib/geo.ts): anchored on UP3 Surabaya Barat, one plane across Java. */
export interface MapPoint {
  x: number;
  y: number;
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
  /** UP3 area id (data/regions.ts). */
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
  /** One-line notes shown under each indicator on the detail page. */
  evidence: Record<MarketKey | InvestKey, string>;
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
  tone: GridStatus | 'info';
  href: string;
  /** UP3 area the link opens in. */
  region?: string;
}
