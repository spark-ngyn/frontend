// Domain types for SPARK Engine (SPKLU planning, PLN UID Jawa Timur).
// Dummy data only for now; shapes are meant to survive the swap to a real backend.

export type Recommendation = 'invest' | 'partnership' | 'optimize' | 'explore';
export type GridStatus = 'ok' | 'warn' | 'critical';
export type Utilization = 'padat' | 'normal' | 'sepi';

/** Position on the Surabaya Barat basemap, in its 1200 × 900 design pixels. */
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
}

export interface Feeder {
  id: string;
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
  name: string;
  position: MapPoint;
}

export interface PriorityRegion {
  id: string;
  name: string;
  score: number;
  recommendation: Recommendation;
  note: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  tone: GridStatus | 'info';
  href: string;
}
