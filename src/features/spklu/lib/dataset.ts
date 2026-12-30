// Backend dataset → what the screens draw and calculate with: names in the app's own style,
// coordinates as world pixels, and the demand grid. Pure, so server and client agree.
import type { Dataset, LatLng, MonthlyMetric } from '../api/types';
import type {
  Candidate,
  ExistingStation,
  Feeder,
  Locality,
  MapPoint,
  Poi,
  PriorityArea,
  Province,
  ProvinceId,
  Region,
  Road,
  Substation,
  UnservedArea
} from '../types';
import { buildDemandGrid, type DemandGrid } from './demand-grid';
import { at, distanceKm, formatCoords } from './geo';
import { utilizationOf } from './utilization';

export interface SparkData {
  asOf: Date;
  /** "30 Nov 2026" */
  dataDate: string;
  /** Last day of the month before, "31 Okt 2026". */
  prevDataDate: string;
  /** "Okt" */
  prevMonth: string;
  utilTargetPct: number;
  /** Latest average price paid per kWh, Rp. */
  tariffRp: number;
  /** Oldest month first. */
  metrics: MonthlyMetric[];
  provinces: Province[];
  priorityAreas: PriorityArea[];
  regions: Region[];
  localities: Locality[];
  unserved: UnservedArea[];
  pois: Poi[];
  roads: Road[];
  substations: Substation[];
  feeders: Feeder[];
  candidates: Candidate[];
  stations: ExistingStation[];
  grid: DemandGrid;
}

/** An SPKLU this close to a busy place would hide its icon. */
const SAME_SPOT_KM = 0.3;

// The snapshot is a date, stored as midnight UTC: format in UTC so it never shifts a day
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});

const point = ([lat, lng]: LatLng) => at(lat, lng);

const mid = (a: MapPoint, b: MapPoint) => `${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;

/** Closed, smoothed path: each vertex becomes the control point between edge midpoints. */
function smoothPath(points: MapPoint[]) {
  const curves = points.map((p, i) => `Q${p.x} ${p.y} ${mid(p, points[(i + 1) % points.length])}`);
  return `M${mid(points[points.length - 1], points[0])}${curves.join('')}Z`;
}

/** Previous month's EV total ÷ the latest one (1 when there is nothing to compare). */
function lastMonthRatio(metrics: MonthlyMetric[]) {
  const [prev, latest] = metrics
    .map((m) => m.ev_cars)
    .filter((v) => v !== null)
    .slice(-2);
  return prev && latest ? prev / latest : 1;
}

const localitiesOf = (r: Dataset['regions'][number]): Locality[] =>
  r.localities.map((l) => ({ name: l.name, at: at(l.lat, l.lng) }));

export function buildSparkData(raw: Dataset): SparkData {
  const asOf = new Date(raw.snapshot.as_of);
  const prevDataDate = dateFormat.format(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth(), 0));
  const provinceName = new Map(raw.provinces.map((p) => [p.id, p.name]));
  const substationName = new Map(raw.substations.map((s) => [s.id, s.name]));

  const regions = raw.regions.map((r): Region => ({
    id: r.id,
    unit: r.unit,
    province: r.province_id,
    box: r.box,
    center: r.center,
    evTotal: r.ev_total,
    defaultSite: r.default_site
  }));

  const stations = raw.stations.map((s): ExistingStation => ({
    id: s.id,
    name: s.name,
    position: at(s.lat, s.lng),
    utilization: utilizationOf(s.util_pct),
    machines: s.machines,
    queuePct: s.queue_pct,
    city: s.city,
    province: provinceName.get(s.province_id) ?? '',
    maxKw: s.max_kw,
    utilPct: s.util_pct,
    kwhPerMonth: s.kwh_per_month,
    sessionsPerDay: s.sessions_per_day,
    approx: s.approx,
    source: s.source
  }));

  return {
    asOf,
    dataDate: dateFormat.format(asOf),
    prevDataDate,
    prevMonth: prevDataDate.split(' ')[1],
    utilTargetPct: raw.snapshot.util_target_pct,
    tariffRp:
      raw.monthly_metrics.findLast((m) => m.price_rp_per_kwh !== null)?.price_rp_per_kwh ?? 0,
    metrics: raw.monthly_metrics,
    provinces: raw.provinces.map((p) => ({
      id: p.id,
      name: p.name,
      evCars: p.ev_cars,
      units: p.units,
      recommendation: p.recommendation,
      score: p.score,
      note: p.note,
      labelAt: p.label_at
    })),
    priorityAreas: raw.priority_areas.map((a) => ({
      id: a.id,
      name: a.name,
      short: a.short_name,
      province: a.province_id,
      score: a.score,
      recommendation: a.recommendation,
      note: a.note,
      at: a.position,
      pillAt: a.pill_at,
      pilot: a.pilot
    })),
    regions,
    localities: raw.regions.flatMap(localitiesOf),
    unserved: raw.regions.map((r) => ({
      region: r.id,
      path: smoothPath(r.unserved.outline.map(point)),
      labelAt: point(r.unserved.label_at)
    })),
    pois: raw.pois.map((p) => {
      const position = at(p.lat, p.lng);
      return {
        id: p.id,
        region: p.region_id,
        name: p.name,
        kind: p.kind,
        position,
        besideStation: stations.some((s) => distanceKm(s.position, position) < SAME_SPOT_KM)
      };
    }),
    roads: raw.roads.map((r) => ({
      name: r.name,
      kmh: r.speed_kmh,
      path: r.path.map(point),
      gates: r.gates.map(point)
    })),
    substations: raw.substations.map((s) => ({
      id: s.id,
      region: s.region_id,
      name: s.name,
      position: at(s.lat, s.lng)
    })),
    feeders: raw.feeders.map((f) => {
      const path = f.route.map(point);
      return {
        id: f.id,
        region: f.region_id,
        name: f.name,
        substation: substationName.get(f.substation_id) ?? '',
        loadPct: f.load_pct,
        capacityMw: f.capacity_mw,
        hourlyLoadMw: f.hourly_load_mw,
        path,
        // The far end of the run, where the feeder's customers are
        labelAt: path[path.length - 1]
      };
    }),
    candidates: raw.candidates.map((c) => {
      const position = at(c.lat, c.lng);
      return {
        id: c.id,
        region: c.region_id,
        name: c.name,
        district: c.district,
        note: c.note,
        address: c.address,
        coords: formatCoords(position),
        position,
        existing: c.existing,
        market: c.market,
        invest: c.invest,
        grid: c.grid,
        feederId: c.feeder_id,
        evWithin10Min: c.ev_within_10_min,
        capexBillion: c.capex_billion,
        paybackYears: c.payback_years,
        plan: {
          dc: c.plan.dc,
          ac: c.plan.ac,
          motorBoxes: c.plan.motor_boxes,
          landM2: c.plan.land_m2
        },
        highlight: c.highlight
      };
    }),
    stations,
    grid: buildDemandGrid(
      raw.regions.map((r, i) => ({
        region: regions[i],
        centers: r.demand_centers,
        emptyZones: r.empty_zones,
        localities: localitiesOf(r)
      })),
      lastMonthRatio(raw.monthly_metrics)
    )
  };
}

export const provinceName = (data: SparkData, id: ProvinceId) =>
  data.provinces.find((p) => p.id === id)?.name ?? '';

/** Cars per SPKLU unit: the plainest "is supply keeping up" signal. */
export const carsPerUnit = (p: Province) => p.evCars / p.units;

export const feedersIn = (data: SparkData, region: string) =>
  data.feeders.filter((f) => f.region === region);
export const getFeeder = (data: SparkData, id: string) => data.feeders.find((f) => f.id === id);
export const getCandidate = (data: SparkData, id: string) =>
  data.candidates.find((c) => c.id === id);
