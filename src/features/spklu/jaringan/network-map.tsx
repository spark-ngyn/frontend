'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BASEMAP, MapCanvas, MapMarker, type MapHandle } from '../components/map-canvas';
import type { MapGuide } from '../components/map-guide';
import { feedersIn } from '../lib/dataset';
import { formatPercent } from '../lib/format';
import { kmToPx } from '../lib/geo';
import { feederStatus } from '../lib/grid';
import type { Bounds } from '../lib/region';
import { useSpark } from '../store';
import type { Feeder, GridStatus, MapPoint, Region, Substation } from '../types';
import { STATUS_META } from './lib';

const GUIDE = {
  id: 'jaringan',
  items: [
    {
      icon: 'route',
      text: 'Klik garis penyulang atau labelnya untuk melihat beban dan sisa kapasitasnya.'
    },
    {
      icon: 'info',
      text: 'Warna garis menunjukkan beban penyulang; artinya ada di keterangan kiri bawah.'
    }
  ]
} satisfies MapGuide;

type Side = 'left' | 'right' | 'above' | 'below';

const pointsOf = (f: Feeder) => f.path.map((p) => `${p.x},${p.y}`).join(' ');

function boxOf(points: MapPoint[]): Bounds {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

/** Screen px around the network when it opens, and around a feeder when flying to it. */
const FIT_PAD = 28;
/** Room kept free at the bottom for the legend card, so no label opens underneath it. */
const LEGEND_PAD = 128;
const FLY_PAD = 96;

/** Labels sit beside the route end, on the side away from the feeder's substation. */
function labelSide(f: Feeder, substations: Substation[]): Side {
  const from = substations.find((s) => s.name === f.substation)?.position ?? f.path[0];
  const dx = f.labelAt.x - from.x;
  const dy = f.labelAt.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'above' : 'below';
}

const LABEL_SHIFT: Record<Side, string> = {
  left: '-translate-x-[calc(50%+8px)]',
  right: 'translate-x-[calc(50%+8px)]',
  above: '-translate-y-[calc(50%+8px)]',
  below: 'translate-y-[calc(50%+8px)]'
};

/** Rough label size in screen px (dot + name + percentage), to keep labels inside the view. */
function labelBox(f: Feeder, side: Side, zoom: number): Bounds {
  const w = 52 + f.name.length * 7;
  const h = 24;
  const gap = 8;
  const { x, y } = f.labelAt;
  const [dx0, dx1] =
    side === 'left' ? [-w - gap, 0] : side === 'right' ? [0, w + gap] : [-w / 2, w / 2];
  const [dy0, dy1] =
    side === 'above' ? [-h - gap, 0] : side === 'below' ? [0, h + gap] : [-h / 2, h / 2];
  return { x0: x + dx0 / zoom, y0: y + dy0 / zoom, x1: x + dx1 / zoom, y1: y + dy1 / zoom };
}

/** Opening view: every feeder, substation and label in a w × h map. */
function fitView(w: number, h: number, feeders: Feeder[], substations: Substation[]) {
  const network = boxOf([...feeders.flatMap((f) => f.path), ...substations.map((s) => s.position)]);
  let box = network;
  let zoom = 1;
  // Label size depends on zoom and zoom on the box: a few rounds settle it.
  for (let i = 0; i < 3; i++) {
    zoom = Math.min(
      (w - 2 * FIT_PAD) / (box.x1 - box.x0),
      (h - 2 * FIT_PAD - LEGEND_PAD) / (box.y1 - box.y0)
    );
    box = feeders
      .map((f) => labelBox(f, labelSide(f, substations), zoom))
      .reduce(
        (b, l) => ({
          x0: Math.min(b.x0, l.x0),
          y0: Math.min(b.y0, l.y0),
          x1: Math.max(b.x1, l.x1),
          y1: Math.max(b.y1, l.y1)
        }),
        network
      );
  }
  const y = (box.y0 + box.y1) / 2 + LEGEND_PAD / 2 / zoom;
  return { center: { x: (box.x0 + box.x1) / 2, y }, zoom };
}

const TRAFO_STEP = kmToPx(0.8);
/** Closer than this (≈75 m) to a dot already placed: a shared trunk road, draw it once. */
const TRAFO_MERGE = kmToPx(0.075);

/**
 * Distribution transformers every ~0,8 km along each feeder, stopping short of the label at its
 * end. Typical spacing, not surveyed positions: the legend says so.
 */
function placeTrafos(feeders: Feeder[]) {
  const out: { key: string; feeder: Feeder; at: MapPoint }[] = [];
  for (const f of feeders) {
    const segments = f.path.slice(1).map((b, i) => {
      const a = f.path[i];
      return { a, b, len: Math.hypot(b.x - a.x, b.y - a.y) };
    });
    const total = segments.reduce((sum, s) => sum + s.len, 0);
    let walked = 0;
    let next = TRAFO_STEP;
    for (const { a, b, len } of segments) {
      while (next <= walked + len && next <= total - TRAFO_STEP / 2) {
        const t = (next - walked) / len;
        const at = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        if (!out.some((o) => Math.hypot(o.at.x - at.x, o.at.y - at.y) < TRAFO_MERGE)) {
          out.push({ key: `${f.id}-${Math.round(next)}`, feeder: f, at });
        }
        next += TRAFO_STEP;
      }
      walked += len;
    }
  }
  return out;
}

interface NetworkMapProps {
  /** UP3 area whose network opens in view. */
  region: Region;
  selectedId: string;
  onSelect: (id: string) => void;
  filter: GridStatus | null;
  className?: string;
}

/** Peta jaringan: feeders coloured by load, clickable; the selected one shows a current flow. */
export function NetworkMap({ region, selectedId, onSelect, filter, className }: NetworkMapProps) {
  const { data } = useSpark();
  const feeders = useMemo(() => feedersIn(data, region.id), [data, region.id]);
  const substations = useMemo(
    () => data.substations.filter((s) => s.region === region.id),
    [data, region.id]
  );
  const trafos = useMemo(() => placeTrafos(feeders), [feeders]);
  const mapRef = useRef<MapHandle>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const shownId = useRef(selectedId);
  const reduce = useReducedMotion();
  // The opening view depends on the map's size, so the map mounts once that is measured.
  const [view, setView] = useState<ReturnType<typeof fitView> | null>(null);

  const measure = (node: HTMLDivElement | null) => {
    boxRef.current = node;
    if (node && !view && node.clientWidth > 0)
      setView(fitView(node.clientWidth, node.clientHeight, feeders, substations));
  };

  // Fly to the selected feeder only when it changes: the design opens on the whole network.
  // (A ref of the last id, not a "first run" flag, so Strict Mode's double effect can't fly.)
  useEffect(() => {
    if (shownId.current === selectedId) return;
    shownId.current = selectedId;
    const f = feeders.find((o) => o.id === selectedId);
    const box = boxRef.current;
    if (!f || !box || !view) return;
    const b = boxOf(f.path);
    const fit = Math.min(
      (box.clientWidth - 2 * FLY_PAD) / Math.max(1, b.x1 - b.x0),
      (box.clientHeight - 2 * FLY_PAD) / Math.max(1, b.y1 - b.y0)
    );
    const zoom = Math.min(1.4, Math.max(view.zoom, fit));
    mapRef.current?.flyTo({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }, zoom);
  }, [selectedId, view, feeders]);

  const visible = (f: Feeder) => filter === null || feederStatus(f.loadPct) === filter;
  // Selected feeder last so it draws on top
  const ordered = feeders.toSorted(
    (a, b) => Number(a.id === selectedId) - Number(b.id === selectedId)
  );

  return (
    <div
      ref={measure}
      className={cn('border-border-default overflow-hidden rounded-2xl border', className)}
    >
      {view && (
        <MapCanvas
          ref={mapRef}
          initialView={view}
          minZoom={Math.min(0.6, view.zoom)}
          maxZoom={4}
          ariaLabel={`Peta jaringan penyulang ${region.unit}`}
          guide={GUIDE}
          className='size-full'
          overlay={<Legend />}
        >
          <svg
            width={BASEMAP.width}
            height={BASEMAP.height}
            viewBox={`0 0 ${BASEMAP.width} ${BASEMAP.height}`}
            className='pointer-events-none absolute inset-0 overflow-visible'
            aria-hidden
          >
            {ordered.map((f) => {
              const status = feederStatus(f.loadPct);
              const selected = f.id === selectedId;
              const shown = visible(f);
              const points = pointsOf(f);
              return (
                <g
                  key={f.id}
                  fill='none'
                  strokeLinejoin='round'
                  strokeLinecap='round'
                  className='transition-opacity duration-200 ease-(--ease-out)'
                  style={{ opacity: shown ? 1 : 0.15 }}
                >
                  {/* Casing so the line reads over roads and labels of the basemap */}
                  <polyline
                    points={points}
                    stroke='var(--card)'
                    strokeWidth={selected ? 9 : 6.5}
                    vectorEffect='non-scaling-stroke'
                  />
                  <polyline
                    points={points}
                    stroke={STATUS_META[status].stroke}
                    strokeWidth={selected ? 5.5 : 3.5}
                    vectorEffect='non-scaling-stroke'
                  />
                  {selected && !reduce && (
                    <motion.polyline
                      points={points}
                      stroke='var(--card)'
                      strokeOpacity={0.85}
                      strokeWidth={2}
                      strokeDasharray='2 14'
                      vectorEffect='non-scaling-stroke'
                      initial={{ strokeDashoffset: 0 }}
                      animate={{ strokeDashoffset: -32 }}
                      transition={{ duration: 1.1, ease: 'linear', repeat: Infinity }}
                    />
                  )}
                  {/* Wide invisible hit line: the only part of the drawing that takes the pointer */}
                  <polyline
                    points={points}
                    stroke='transparent'
                    strokeWidth={18}
                    vectorEffect='non-scaling-stroke'
                    className={cn(shown && 'cursor-pointer [pointer-events:visibleStroke]')}
                    onClick={() => onSelect(f.id)}
                  />
                </g>
              );
            })}
          </svg>

          {trafos.map(({ key, feeder, at }) => (
            <MapMarker key={key} at={at} interactive={false}>
              <span
                aria-hidden
                className='bg-card block size-[7px] rounded-[1.5px] border-[1.5px] transition-opacity duration-200 ease-(--ease-out)'
                style={{
                  borderColor: STATUS_META[feederStatus(feeder.loadPct)].stroke,
                  opacity: visible(feeder) ? 1 : 0.15
                }}
              />
            </MapMarker>
          ))}

          {substations.map((s) => (
            <MapMarker key={s.id} at={s.position} interactive={false} className='z-10'>
              <span className='bg-text-primary text-bg-surface flex items-center gap-1.5 rounded-lg py-[5px] pr-2 pl-1.5 text-xs leading-4 font-semibold whitespace-nowrap shadow-sm'>
                <Icons.zap className='text-brand-yellow size-3.5' />
                {s.name}
              </span>
            </MapMarker>
          ))}

          {feeders.map((f) => {
            const status = feederStatus(f.loadPct);
            const selected = f.id === selectedId;
            const shown = visible(f);
            return (
              <MapMarker
                key={f.id}
                at={f.labelAt}
                interactive={shown}
                className={cn(selected ? 'z-30' : 'z-20')}
              >
                <button
                  type='button'
                  tabIndex={-1}
                  aria-label={`Pilih penyulang ${f.name}, beban ${f.loadPct}%`}
                  onClick={() => onSelect(f.id)}
                  className={cn(
                    'bg-card flex items-center gap-[5px] rounded-md py-[3px] pr-[7px] pl-1.5 text-xs leading-4 font-semibold whitespace-nowrap shadow-xs transition-[opacity,border-color] duration-200 ease-(--ease-out)',
                    LABEL_SHIFT[labelSide(f, substations)],
                    selected
                      ? 'border-text-primary border-[1.5px]'
                      : 'border-border-default hover:border-border-strong border',
                    !shown && 'opacity-25'
                  )}
                >
                  <span
                    aria-hidden
                    className='size-[7px] rounded-full'
                    style={{ background: STATUS_META[status].stroke }}
                  />
                  <span className='text-text-primary'>{f.name}</span>
                  <span className={STATUS_META[status].tileText}>{formatPercent(f.loadPct)}</span>
                </button>
              </MapMarker>
            );
          })}
        </MapCanvas>
      )}
    </div>
  );
}

function Legend() {
  return (
    <div className='bg-card border-border-default pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-2 rounded-xl border px-3.5 py-3 shadow-sm'>
      <p className='text-text-primary text-xs leading-4 font-semibold'>
        Warna jalur = seberapa penuh
      </p>
      {(['ok', 'warn', 'critical'] as const).map((s) => (
        <div key={s} className='flex items-center gap-2'>
          <span
            aria-hidden
            className='h-[5px] w-[22px] rounded-[3px]'
            style={{ background: STATUS_META[s].stroke }}
          />
          <span className='text-text-secondary text-xs leading-4'>
            {STATUS_META[s].label} · {STATUS_META[s].range}
          </span>
        </div>
      ))}
      <div className='flex items-center gap-2'>
        <span
          aria-hidden
          className='bg-card border-text-secondary size-2 rounded-[1.5px] border-[1.5px]'
        />
        <span className='text-text-secondary text-xs leading-4'>
          Trafo distribusi (perkiraan letak)
        </span>
      </div>
    </div>
  );
}
