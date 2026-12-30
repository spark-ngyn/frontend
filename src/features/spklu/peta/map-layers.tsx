'use client';

// Map overlays for "Peta potensi", all in basemap pixels. Each layer stays mounted and
// fades with opacity, so toggling a layer is an interruptible CSS transition.
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { motion, useReducedMotion } from 'motion/react';
import { memo, useMemo, useState } from 'react';
import { REC_META } from '../components/badges';
import { BASEMAP, MapMarker } from '../components/map-canvas';
import { PinCandidate, PinExisting, UTILIZATION_LABEL } from '../components/pins';
import { HEX_R, type Hex } from '../lib/demand-grid';
import { formatNumber } from '../lib/format';
import { feederStatus } from '../lib/grid';
import { useSpark } from '../store';
import type {
  ExistingStation,
  GridStatus,
  MapPoint,
  Poi,
  Recommendation,
  ScoredCandidate
} from '../types';
import { DEMAND_LABEL, POI_KIND_LABEL, REACH_RINGS } from './data';

const FADE = 'transition-opacity duration-200 ease-(--ease-out)';

/** Wrapper for HTML marker layers: fades, and drops out of hit-testing and tab order when off. */
function MarkerLayer({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div
      inert={!on}
      className={cn('pointer-events-none absolute inset-0', FADE, on ? 'opacity-100' : 'opacity-0')}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------------------
// SVG layers (hexagons, unserved area, feeders, drive-time rings)

const STATUS_STROKE: Record<GridStatus, string> = {
  ok: 'var(--status-ok)',
  warn: 'var(--status-warn)',
  critical: 'var(--status-critical)'
};

/**
 * Fill strength per demand level (1–5). Quiet hexagons stay see-through so the streets and
 * place names of the real map read through them; only the busy ones go near-solid.
 */
const LEVEL_OPACITY = [0, 0.28, 0.5, 0.66, 0.78, 0.86];

/**
 * One month of demand hexagons. Memoised: hover state lives outside. No pointer events:
 * hover is a geometric hit-test on the map (hexAt), so drags pass straight through.
 */
const HexGroup = memo(function HexGroup({
  hexes,
  prev,
  shown
}: {
  hexes: Hex[];
  prev: boolean;
  shown: boolean;
}) {
  return (
    <g
      className='transition-opacity duration-300 ease-(--ease-out)'
      style={{ opacity: shown ? 1 : 0 }}
    >
      {hexes.map((h) => (
        <polygon
          key={h.id}
          points={h.points}
          fill={`var(--demand-${prev ? h.prevLevel : h.level})`}
          fillOpacity={LEVEL_OPACITY[prev ? h.prevLevel : h.level]}
          stroke='var(--card)'
          strokeOpacity={0.9}
          strokeWidth={1.25}
          strokeLinejoin='round'
          vectorEffect='non-scaling-stroke'
        />
      ))}
    </g>
  );
});

const HEX_BOX: React.CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' };

/**
 * The hovered hexagon lifts out of the grid: full colour, white edge, soft shadow and a
 * 1.1× pop (140 ms ease-out, none with reduced motion). Keyed by id, so moving to the next
 * hexagon swaps instantly and only the small pop plays: it reads as "this is pressable".
 */
function HoveredHex({ hex, compare }: { hex: Hex; compare: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.polygon
      key={hex.id}
      points={hex.points}
      fill={`var(--demand-${compare ? hex.prevLevel : hex.level})`}
      stroke='var(--card)'
      strokeWidth={2.5}
      strokeLinejoin='round'
      vectorEffect='non-scaling-stroke'
      initial={{ scale: 1 }}
      animate={{ scale: reduce ? 1 : 1.12 }}
      transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
      style={{ ...HEX_BOX, filter: 'drop-shadow(0 3px 6px rgb(16 32 51 / 0.28))' }}
    />
  );
}

/** Clicked hexagon: a solid outline that stays while its summary card is open. */
function SelectedHex({ hex, compare }: { hex: Hex; compare: boolean }) {
  return (
    <g>
      <polygon
        points={hex.points}
        fill={`var(--demand-${compare ? hex.prevLevel : hex.level})`}
        stroke='var(--brand-blue-700)'
        strokeWidth={3}
        strokeLinejoin='round'
        vectorEffect='non-scaling-stroke'
        style={HEX_BOX}
      />
      <polygon
        points={hex.points}
        fill='none'
        stroke='var(--card)'
        strokeWidth={1}
        strokeLinejoin='round'
        vectorEffect='non-scaling-stroke'
        style={{ ...HEX_BOX, transform: 'scale(0.82)' }}
      />
    </g>
  );
}

interface SvgLayersProps {
  /** UP3 area whose demand grid is drawn. */
  region: string;
  layers: { demand: boolean; unserved: boolean; feeders: boolean; reach: boolean };
  compare: boolean;
  hovered: Hex | null;
  selectedHex: Hex | null;
  reachCenter: MapPoint | null;
}

export function SvgLayers({
  region,
  layers,
  compare,
  hovered,
  selectedHex,
  reachCenter
}: SvgLayersProps) {
  const { data } = useSpark();
  const hexes = useMemo(() => data.grid.hexes.filter((h) => h.region === region), [data, region]);
  return (
    <svg
      aria-hidden
      width={BASEMAP.width}
      height={BASEMAP.height}
      viewBox={`0 0 ${BASEMAP.width} ${BASEMAP.height}`}
      className='pointer-events-none absolute inset-0 overflow-visible'
    >
      {/* Demand: this month and last month cross-fade */}
      <g className={FADE} style={{ opacity: layers.demand ? 1 : 0 }}>
        <HexGroup hexes={hexes} prev={false} shown={!compare} />
        <HexGroup hexes={hexes} prev shown={compare} />
        {selectedHex && layers.demand && <SelectedHex hex={selectedHex} compare={compare} />}
        {hovered && layers.demand && <HoveredHex hex={hovered} compare={compare} />}
      </g>

      {/* Belum terlayani */}
      <g className={FADE} style={{ opacity: layers.unserved ? 1 : 0 }}>
        {data.unserved.map((u) => (
          <path
            key={u.region}
            d={u.path}
            fill='var(--text-primary)'
            fillOpacity={0.07}
            stroke='var(--brand-teal-600)'
            strokeWidth={2}
            strokeDasharray='5 5'
            vectorEffect='non-scaling-stroke'
          />
        ))}
      </g>

      {/* Drive-time rings around the selected (or best) candidate */}
      <g className={FADE} style={{ opacity: layers.reach && reachCenter ? 1 : 0 }}>
        {reachCenter && (
          <g
            style={{
              transform: `translate(${reachCenter.x}px, ${reachCenter.y}px)`,
              transition: 'transform 450ms var(--ease-in-out)'
            }}
          >
            {REACH_RINGS.toReversed().map((ring, i) => (
              <circle
                key={ring.minutes}
                r={ring.r}
                fill='var(--brand-blue-500)'
                fillOpacity={0.06 + i * 0.03}
                stroke='var(--brand-blue-600)'
                strokeWidth={1.5}
                strokeDasharray='6 4'
                vectorEffect='non-scaling-stroke'
              />
            ))}
            {REACH_RINGS.map((ring) => (
              <text
                key={ring.minutes}
                y={-ring.r + 14}
                textAnchor='middle'
                className='text-[11px] font-bold'
                fill='var(--brand-blue-700)'
                stroke='var(--bg-surface)'
                strokeWidth={3}
                paintOrder='stroke'
              >
                {ring.minutes} mnt
              </text>
            ))}
          </g>
        )}
      </g>

      {/* Jalur penyulang */}
      <g className={FADE} style={{ opacity: layers.feeders ? 1 : 0 }}>
        {data.feeders.map((f) => {
          const points = f.path.map((p) => `${p.x},${p.y}`).join(' ');
          return (
            <g key={f.id}>
              <polyline
                points={points}
                fill='none'
                stroke='var(--bg-surface)'
                strokeWidth={6}
                strokeLinecap='round'
                strokeLinejoin='round'
                vectorEffect='non-scaling-stroke'
              />
              <polyline
                points={points}
                fill='none'
                stroke={STATUS_STROKE[feederStatus(f.loadPct)]}
                strokeWidth={3}
                strokeLinecap='round'
                strokeLinejoin='round'
                vectorEffect='non-scaling-stroke'
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------------------
// HTML marker layers

export function UnservedLabel({ on }: { on: boolean }) {
  const { data } = useSpark();
  return (
    <MarkerLayer on={on}>
      {data.unserved.map((u) => (
        <MapMarker key={u.region} at={u.labelAt} interactive={false}>
          <span className='bg-brand-teal-600 block rounded-md px-2 py-1 text-xs leading-4 font-semibold whitespace-nowrap text-white shadow-sm'>
            Belum terlayani · &gt;10 menit ke SPKLU
          </span>
        </MapMarker>
      ))}
    </MarkerLayer>
  );
}

const STATUS_DOT: Record<GridStatus, string> = {
  ok: 'bg-status-ok',
  warn: 'bg-status-warn',
  critical: 'bg-status-critical'
};

export function FeederLabels({ on }: { on: boolean }) {
  const { data } = useSpark();
  return (
    <MarkerLayer on={on}>
      {/* Label floats just above the far end of the run, clear of a pin sitting there */}
      {data.feeders.map((f) => (
        <MapMarker key={f.id} at={f.labelAt} anchor='bottom' interactive={false}>
          <span className='bg-card/95 mb-4 text-text-primary border-border-default flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-[14px] font-semibold whitespace-nowrap shadow-sm'>
            <span
              aria-hidden
              className={cn('size-1.5 rounded-full', STATUS_DOT[feederStatus(f.loadPct)])}
            />
            {f.name} · {f.loadPct}%
          </span>
        </MapMarker>
      ))}
      {data.substations.map((s) => (
        <MapMarker key={s.id} at={s.position}>
          <span
            title={s.name}
            className='bg-text-primary text-card ring-card flex size-5 items-center justify-center rounded-[5px] shadow-md ring-2'
          >
            <Icons.factory className='size-3' />
          </span>
        </MapMarker>
      ))}
    </MarkerLayer>
  );
}

const POI_ICON: Record<Poi['kind'], React.ComponentType<{ className?: string }>> = {
  mal: Icons.store,
  kampus: Icons.community,
  kantor: Icons.building,
  hotel: Icons.building,
  publik: Icons.mapPin
};

export function PoiLayer({ on }: { on: boolean }) {
  const { data } = useSpark();
  return (
    <MarkerLayer on={on}>
      {data.pois.map((poi) => {
        const Icon = POI_ICON[poi.kind];
        return (
          <MapMarker key={poi.id} at={poi.position}>
            <span
              title={`${POI_KIND_LABEL[poi.kind]} · ${poi.name}`}
              className={cn(
                'bg-card text-brand-teal-600 border-border-default flex size-[22px] items-center justify-center rounded-md border shadow-sm',
                // an SPKLU pin sits on the same spot: sit beside it, up and to the right
                poi.besideStation && 'translate-x-4 -translate-y-4'
              )}
            >
              <Icon className='size-3.5' />
            </span>
          </MapMarker>
        );
      })}
    </MarkerLayer>
  );
}

const RING_TONE: Record<Recommendation | 'station', string> = {
  invest: 'border-rec-invest bg-rec-invest/15',
  partnership: 'border-rec-partner bg-rec-partner/15',
  optimize: 'border-rec-optimize bg-rec-optimize/15',
  explore: 'border-rec-explore bg-rec-explore/15',
  station: 'border-brand-blue-600 bg-brand-blue-600/15'
};

/** Soft ring under the selected point ("Titik terpilih"). */
export function SelectedRing({ at, tone }: { at: MapPoint; tone: Recommendation | 'station' }) {
  return (
    <MapMarker at={at} interactive={false}>
      <motion.span
        key={`${at.x}-${at.y}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className={cn('block size-[46px] rounded-full border-2', RING_TONE[tone])}
      />
    </MapMarker>
  );
}

interface StationPinsProps {
  on: boolean;
  selectedId: string | null;
  onSelect: (station: ExistingStation) => void;
}

export function StationPins({ on, selectedId, onSelect }: StationPinsProps) {
  const { data } = useSpark();
  const reduce = useReducedMotion();
  return (
    <MarkerLayer on={on}>
      {data.stations.map((s, i) => (
        <MapMarker key={s.id} at={s.position} style={{ zIndex: selectedId === s.id ? 2 : 1 }}>
          <motion.button
            type='button'
            data-map-interactive
            initial={reduce ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.2,
              delay: 0.1 + Math.min(i, 12) * 0.03,
              ease: [0.23, 1, 0.32, 1]
            }}
            onClick={() => onSelect(s)}
            aria-label={`SPKLU ${s.name}, ${UTILIZATION_LABEL[s.utilization].toLowerCase()}`}
            title={`SPKLU ${s.name} · ${s.city} · ${UTILIZATION_LABEL[s.utilization]}`}
            className='focus-visible:ring-ring pointer-events-auto block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-offset-2'
          >
            <PinExisting
              utilization={s.utilization}
              className={cn(
                'transition-[scale] duration-150 ease-(--ease-out) hover:scale-110',
                selectedId === s.id && 'scale-110'
              )}
            />
          </motion.button>
        </MapMarker>
      ))}
    </MarkerLayer>
  );
}

interface CandidatePinsProps {
  on: boolean;
  candidates: ScoredCandidate[];
  recFilter: Record<Recommendation, boolean>;
  selectedId: string | null;
  onSelect: (candidate: ScoredCandidate) => void;
}

export function CandidatePins({
  on,
  candidates,
  recFilter,
  selectedId,
  onSelect
}: CandidatePinsProps) {
  const reduce = useReducedMotion();
  return (
    <MarkerLayer on={on}>
      {candidates.map((c) => {
        const shown = recFilter[c.recommendation];
        const active = selectedId === c.id;
        return (
          <MapMarker
            key={c.id}
            at={c.position}
            anchor='bottom'
            style={{ zIndex: active ? 30 : 20 - Math.min(c.rank, 19) }}
          >
            <motion.button
              type='button'
              data-map-interactive
              inert={!shown}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: 0.15 + c.rank * 0.03, ease: [0.23, 1, 0.32, 1] }}
              onClick={() => onSelect(c)}
              aria-label={`Kandidat ${c.name}, skor ${c.score}, ${REC_META[c.recommendation].label}`}
              aria-pressed={active}
              className={cn(
                'focus-visible:ring-ring block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                shown ? 'pointer-events-auto' : 'pointer-events-none'
              )}
            >
              <PinCandidate
                score={c.score}
                recommendation={c.recommendation}
                active={active}
                className={cn(
                  'transition-[opacity,translate,scale] duration-200 ease-(--ease-out)',
                  shown
                    ? 'opacity-100 hover:-translate-y-0.5 hover:scale-105'
                    : 'scale-95 opacity-0'
                )}
              />
            </motion.button>
          </MapMarker>
        );
      })}
    </MarkerLayer>
  );
}

/**
 * Small dark chip above the hovered hexagon. Stays mounted and just moves between
 * neighbouring hexagons; only appearing and leaving fade. The pointer passes through it.
 */
export function HexTooltip({ hex, compare }: { hex: Hex | null; compare: boolean }) {
  // Keeps the last hexagon after the pointer leaves, so the chip can fade out in place
  const [last, setLast] = useState(hex);
  if (hex && hex !== last) setLast(hex);
  const shown = hex ?? last;
  if (!shown) return null;
  const ev = compare ? shown.prevEv : shown.ev;
  const growth = shown.ev - shown.prevEv;
  return (
    <MapMarker
      at={{ x: shown.x, y: shown.y - HEX_R * 1.15 }}
      anchor='bottom'
      interactive={false}
      style={{ zIndex: 40 }}
    >
      <span
        aria-hidden
        className={cn(
          'bg-text-primary text-card mb-1.5 flex min-w-[168px] flex-col gap-1 rounded-lg px-3 py-2 whitespace-nowrap shadow-lg',
          'transition-[opacity,translate] duration-150 ease-(--ease-out) motion-reduce:translate-y-0',
          hex ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
        )}
      >
        <span className='text-[11px] leading-4 opacity-70'>
          Sekitar {shown.area}
          {compare ? ' · bulan lalu' : ''}
        </span>
        <span className='flex items-baseline gap-2'>
          <span className='text-base leading-5 font-semibold tabular-nums'>{formatNumber(ev)}</span>
          <span className='text-xs leading-4'>mobil listrik</span>
          {!compare && growth > 0 && (
            <span className='text-status-ok ml-auto text-[11px] leading-4 font-semibold tabular-nums'>
              ▲ {formatNumber(growth)}
            </span>
          )}
        </span>
        <span className='text-[11px] leading-4 opacity-70'>
          {DEMAND_LABEL[compare ? shown.prevLevel : shown.level]} · peringkat {shown.rank} dari{' '}
          {shown.of}
        </span>
        <span className='border-card/15 mt-0.5 flex items-center gap-1 border-t pt-1.5 text-[11px] leading-4 font-medium'>
          Klik untuk ringkasan area
          <Icons.chevronRight className='size-3' />
        </span>
      </span>
    </MapMarker>
  );
}
