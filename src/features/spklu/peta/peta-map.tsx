'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue
} from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MapCanvas, type MapHandle, type MapViewport } from '../components/map-canvas';
import type { MapGuide } from '../components/map-guide';
import { PinExisting } from '../components/pins';
import { hexAt } from '../lib/demand-grid';
import { at, kmToPx, zoomToScale } from '../lib/geo';
import { regionView, shortUnit, type Bounds } from '../lib/region';
import { useSpark } from '../store';
import type { MapPoint, Region, ScoredCandidate } from '../types';
import { LayerChip } from './layer-panel';
import {
  CandidatePins,
  FeederLabels,
  HexTooltip,
  PoiLayer,
  SelectedRing,
  StationPins,
  SvgLayers,
  UnservedLabel
} from './map-layers';
import { usePeta } from './peta-context';
import { SelectionCard, type Selection } from './selection-card';

const GUIDE = {
  id: 'peta-potensi',
  items: [
    {
      icon: 'target',
      text: 'Arahkan kursor ke kotak segi enam untuk melihat jumlah mobil listrik di area itu.'
    },
    {
      icon: 'mapPin',
      text: 'Klik kotak, titik kandidat, atau SPKLU untuk membuka ringkasannya.'
    },
    { icon: 'layers', text: 'Pilih lapisan yang ingin ditampilkan di panel kiri.' },
    { icon: 'zoomOut', text: 'Perkecil peta untuk melihat SPKLU di seluruh Jawa.' }
  ]
} satisfies MapGuide;

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface PetaMapProps {
  candidates: ScoredCandidate[];
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
  onBoundsChange: (bounds: Bounds) => void;
  mapRef: React.RefObject<MapHandle | null>;
  /** Current zoom, kept in sync every frame (no re-render). */
  zoom: MotionValue<number>;
  className?: string;
}

export function PetaMap({
  candidates,
  selection,
  onSelect,
  onBoundsChange,
  mapRef,
  zoom,
  className
}: PetaMapProps) {
  const { layers, recFilter, compare, panelOpen } = usePeta();
  const { area, data } = useSpark();
  const reduce = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const hoveredRef = useRef<number | null>(null);

  // Hover is a hit-test on the pointer's world position (MapCanvas gives null over pins,
  // while dragging and outside), so the gaps between hexagons and the tooltip never
  // interrupt it. Re-render only when the hexagon under the pointer changes.
  const handleHover = useCallback(
    (point: MapPoint | null) => {
      const hex = layers.demand && point ? hexAt(data.grid, point) : null;
      const id = hex && hex.region === area.id ? hex.id : null;
      if (id === hoveredRef.current) return;
      hoveredRef.current = id;
      setHoveredId(id);
    },
    [layers.demand, data, area.id]
  );
  const hovered = layers.demand && hoveredId !== null ? data.grid.hexes[hoveredId] : null;
  const selectedHex = selection?.kind === 'hex' ? selection.hex : null;

  // A click (not a drag) on the map: open the hexagon's summary, or close the card
  const handleMapClick = useCallback(
    (point: MapPoint) => {
      const found = layers.demand ? hexAt(data.grid, point) : null;
      const hex = found && found.region === area.id ? found : null;
      onSelect(hex && hex.id !== selectedHex?.id ? { kind: 'hex', hex } : null);
    },
    [layers.demand, data, onSelect, selectedHex?.id, area.id]
  );

  // Visible bounds: MapCanvas reports every frame the view moves; report upward once the
  // view has settled for 120 ms so the counters tween once per gesture, not every frame.
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handleViewChange = useCallback(
    (view: MapViewport) => {
      zoom.set(view.zoom);
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => onBoundsChange(view), 120);
    },
    [onBoundsChange, zoom]
  );
  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // Esc closes the card
  useEffect(() => {
    if (!selection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelect(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, onSelect]);

  const selectedPoint =
    selection?.kind === 'candidate'
      ? selection.candidate.position
      : selection?.kind === 'station'
        ? selection.station.position
        : null;
  const reachCenter = selectedPoint ?? selectedHex ?? candidates[0]?.position ?? null;

  const overlay = (
    <>
      <div className='absolute top-4 left-4 z-20 flex flex-wrap gap-2'>
        <AnimatePresence initial={false}>
          {!panelOpen && (
            <motion.div
              key='chip'
              initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              style={{ transformOrigin: 'top left' }}
            >
              <LayerChip />
            </motion.div>
          )}
        </AnimatePresence>
        <ScopeButton mapRef={mapRef} zoom={zoom} area={area} />
      </div>

      <AnimatePresence>
        {compare && (
          <motion.div
            key='compare'
            role='status'
            className='pointer-events-none absolute top-4 left-1/2 z-10 -translate-x-1/2'
            initial={{ opacity: 0, y: reduce ? 0 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <span className='bg-text-primary text-card flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs leading-4 font-semibold whitespace-nowrap shadow-md'>
              <Icons.calendar className='size-3.5' />
              Data bulan lalu · {data.prevDataDate}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selection && (
          <SelectionCard
            key='card'
            selection={selection}
            candidates={candidates}
            onClose={() => onSelect(null)}
            onSelectCandidate={(c) => {
              onSelect({ kind: 'candidate', candidate: c });
            }}
            className='absolute top-4 right-4 z-20 max-w-[calc(100%-2rem)]'
          />
        )}
      </AnimatePresence>

      <Legend compare={compare} />
      <ScaleBar zoom={zoom} />
    </>
  );

  return (
    <div
      className={cn(
        'relative',
        // "This is pressable": a hand over a hexagon, MapLibre's grab hand elsewhere
        hovered && '[&_.maplibregl-canvas]:cursor-pointer',
        className
      )}
    >
      <MapCanvas
        ref={mapRef}
        initialView={regionView(area)}
        minZoom={0.6}
        maxZoom={6}
        ariaLabel={`Peta potensi SPKLU ${area.unit}`}
        guide={GUIDE}
        className='border-border-default absolute inset-0 rounded-2xl border'
        onBackgroundClick={handleMapClick}
        onViewChange={handleViewChange}
        onHover={handleHover}
        overlay={overlay}
      >
        <SvgLayers
          region={area.id}
          layers={layers}
          compare={compare}
          hovered={hovered}
          selectedHex={selectedHex}
          reachCenter={reachCenter}
        />
        <UnservedLabel on={layers.unserved} />
        <FeederLabels on={layers.feeders} />
        <PoiLayer on={layers.poi} />
        {selectedPoint && (
          <SelectedRing
            at={selectedPoint}
            tone={selection?.kind === 'candidate' ? selection.candidate.recommendation : 'station'}
          />
        )}
        <StationPins
          on={layers.existing}
          selectedId={selection?.kind === 'station' ? selection.station.id : null}
          onSelect={(station) => onSelect({ kind: 'station', station })}
        />
        <CandidatePins
          on={layers.candidates}
          candidates={candidates}
          recFilter={recFilter}
          selectedId={selection?.kind === 'candidate' ? selection.candidate.id : null}
          onSelect={(candidate) => onSelect({ kind: 'candidate', candidate })}
        />
        {/* The card already says it all for the selected hexagon */}
        <HexTooltip hex={hovered?.id === selectedHex?.id ? null : hovered} compare={compare} />
      </MapCanvas>
    </div>
  );
}

function Legend({ compare }: { compare: boolean }) {
  return (
    <div className='bg-card border-border-default pointer-events-none absolute bottom-4 left-4 z-10 hidden flex-col gap-2.5 rounded-xl border px-3.5 py-3 shadow-lg sm:flex'>
      <p className='text-text-primary text-xs leading-4 font-semibold'>
        Pemilik mobil listrik per area 500 m
        <span
          className={cn(
            'text-text-muted font-normal transition-opacity duration-200',
            compare ? 'opacity-100' : 'opacity-0'
          )}
        >
          {' '}
          · bulan lalu
        </span>
      </p>
      <div className='flex w-[188px] flex-col gap-2.5'>
        <div className='flex gap-0.5'>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className='h-2.5 flex-1 rounded-[2px]'
              style={{ background: `var(--demand-${n})` }}
            />
          ))}
        </div>
        <div className='text-text-muted flex justify-between text-xs leading-4'>
          <span>Sedikit</span>
          <span>Banyak</span>
        </div>
      </div>
      <div className='text-text-secondary flex items-center gap-3 text-xs leading-4'>
        <span className='flex items-center gap-1'>
          <PinExisting utilization='padat' size='sm' />
          Sering antre
        </span>
        <span className='flex items-center gap-1'>
          <PinExisting utilization='normal' size='sm' />
          Normal
        </span>
        <span className='flex items-center gap-1'>
          <PinExisting utilization='sepi' size='sm' />
          Sepi
        </span>
      </div>
    </div>
  );
}

const SCALE_STEPS = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
const SCALE_BASE_PX = 120;

/** Largest round distance whose bar fits in 120 px at zoom k (screen px per world px). */
function scaleStep(k: number) {
  return SCALE_STEPS.toReversed().find((s) => kmToPx(s) * k <= SCALE_BASE_PX) ?? SCALE_STEPS[0];
}

function ScaleBar({ zoom }: { zoom: MotionValue<number> }) {
  const [step, setStep] = useState(() => scaleStep(zoom.get()));
  useMotionValueEvent(zoom, 'change', (k) => {
    const next = scaleStep(k);
    if (next !== step) setStep(next);
  });
  const scaleX = useTransform(zoom, (k) => (kmToPx(scaleStep(k)) * k) / SCALE_BASE_PX);

  return (
    <div
      aria-hidden
      className='pointer-events-none absolute right-16 bottom-4 z-10 flex flex-col gap-0.5'
      style={{ width: SCALE_BASE_PX }}
    >
      <span className='text-text-primary text-xs leading-4 font-medium [text-shadow:0_0_3px_var(--bg-surface)]'>
        {step < 1 ? `${step * 1000} m` : `${step} km`}
      </span>
      <motion.span
        className='bg-text-primary ring-card block h-1 rounded-full ring-1'
        style={{ scaleX, originX: 0 }}
      />
    </div>
  );
}

/** Below this map scale the view shows (most of) Java rather than one UP3. */
const WIDE_SCALE = zoomToScale(7.5);
const JAVA_VIEW = { center: at(-7.35, 110.45), zoom: zoomToScale(5.6) };

/** One click between the UP3 detail and all SPKLU on Java, for people who don't zoom maps. */
function ScopeButton({
  mapRef,
  zoom,
  area
}: {
  mapRef: React.RefObject<MapHandle | null>;
  zoom: MotionValue<number>;
  area: Region;
}) {
  const [wide, setWide] = useState(() => zoom.get() < WIDE_SCALE);
  useMotionValueEvent(zoom, 'change', (k) => setWide(k < WIDE_SCALE));
  const target = wide ? regionView(area) : JAVA_VIEW;
  return (
    <Button
      type='button'
      variant='outline'
      data-map-interactive
      onClick={() => mapRef.current?.flyTo(target.center, target.zoom)}
      className='bg-card border-border-default text-text-primary hover:bg-bg-subtle h-10 gap-2 rounded-xl px-3 text-sm font-semibold shadow-md active:scale-[0.98]'
    >
      {wide ? (
        <Icons.locate className='text-brand-blue-600 size-[18px]' />
      ) : (
        <Icons.map className='text-brand-blue-600 size-[18px]' />
      )}
      {wide ? `Kembali ke ${shortUnit(area)}` : 'Lihat se-Jawa'}
    </Button>
  );
}
