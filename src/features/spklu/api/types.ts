// Response shapes of the backend's /api/spklu endpoints. lib/dataset.ts turns the dataset into
// what the screens use. Coordinates are [lat, lng].
import type {
  GridStatus,
  InvestIndicators,
  MarketIndicators,
  Poi,
  ProvinceId,
  Recommendation,
  Region
} from '../types';

export type LatLng = [lat: number, lng: number];

export interface MonthlyMetric {
  /** "2026-11" */
  month: string;
  /** null: not published that month. */
  energy_mwh: number | null;
  price_rp_per_kwh: number | null;
  util_pct: number | null;
  units: number | null;
  locations: number | null;
  ev_cars: number | null;
  ev_growth_pct: number | null;
}

export interface RegionRow {
  id: string;
  unit: string;
  province_id: ProvinceId;
  box: Region['box'];
  center: LatLng;
  ev_total: number;
  default_site: Region['defaultSite'];
  demand_centers: { lat: number; lng: number; sx_km: number; sy_km: number; weight: number }[];
  empty_zones: Region['box'][];
  localities: { name: string; lat: number; lng: number }[];
  unserved: { outline: LatLng[]; label_at: LatLng };
}

export interface Dataset {
  snapshot: { as_of: string; util_target_pct: number };
  monthly_metrics: MonthlyMetric[];
  provinces: {
    id: ProvinceId;
    name: string;
    ev_cars: number;
    units: number;
    recommendation: Recommendation;
    score: number;
    note: string;
    label_at: LatLng;
  }[];
  priority_areas: {
    id: string;
    name: string;
    short_name: string;
    province_id: ProvinceId;
    score: number;
    recommendation: Recommendation;
    note: string;
    position: LatLng;
    pill_at: LatLng;
    pilot: boolean;
  }[];
  regions: RegionRow[];
  pois: {
    id: string;
    region_id: string;
    name: string;
    kind: Poi['kind'];
    lat: number;
    lng: number;
  }[];
  roads: { name: string; speed_kmh: number; path: LatLng[]; gates: LatLng[] }[];
  substations: { id: string; region_id: string; name: string; lat: number; lng: number }[];
  feeders: {
    id: string;
    region_id: string;
    substation_id: string;
    name: string;
    load_pct: number;
    capacity_mw: number;
    route: LatLng[];
    hourly_load_mw: number[];
  }[];
  candidates: {
    id: string;
    region_id: string;
    feeder_id: string;
    name: string;
    district: string;
    note: string;
    address: string;
    lat: number;
    lng: number;
    existing: boolean;
    market: MarketIndicators;
    invest: InvestIndicators;
    grid: GridStatus;
    ev_within_10_min: number;
    capex_billion: number;
    payback_years: number;
    plan: { dc: number; ac: number; motor_boxes: number; land_m2: number };
    highlight: string;
  }[];
  stations: {
    id: string;
    name: string;
    city: string;
    province_id: ProvinceId;
    lat: number;
    lng: number;
    max_kw: number;
    machines: number;
    approx: boolean;
    source: 'pln-jatim' | 'osm';
    util_pct: number;
    queue_pct: number;
    kwh_per_month: number;
    sessions_per_day: number;
  }[];
}

export interface ScenarioInput {
  region_id: string;
  name: string;
  station_type: 'center' | 'standar' | 'ac';
  lat: number;
  lng: number;
  dc: number;
  ac: number;
  margin_rp: number;
  invest_billion: number | null;
  score: number;
  /** null: never pays back. */
  payback_years: number | null;
  place: string;
}

export interface ScenarioRow extends ScenarioInput {
  id: string;
}
