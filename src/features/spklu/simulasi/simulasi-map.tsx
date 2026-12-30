'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MapCanvas, MapMarker } from '../components/map-canvas';
import type { MapGuide } from '../components/map-guide';
import { PinExisting } from '../components/pins';
import { useSpark } from '../store';
import type { MapPoint, Road } from '../types';
import { isochrones } from './isochrones';
import { STATION_TYPES } from './model';
import { headline, useSimulasi } from './simulasi-context';
import { StationLayer } from './station-layer';

const NOTE_MS = 6000;

const GUIDE = {
  id: 'simulasi',
  items: [
    {
      icon: 'move',
      text: 'Seret titik SPKLU berskor ke lokasi lain. Skor, beban jaringan, dan balik modal langsung dihitung ulang.'
    },
    {
      icon: 'trash',
      text: 'Arahkan kursor ke titik itu lalu klik tombol × untuk menghapusnya.'
    },
    {
      icon: 'dragDrop',
      text: 'Seret kartu jenis SPKLU dari panel kiri ke peta untuk menaruh SPKLU baru.'
    },
    { icon: 'undo', text: 'Salah pindah? Klik Urungkan di kotak pemberitahuan.' }
  ]
} satisfies MapGuide;

const MIN_ZOOM = 0.3;
const MAX_ZOOM = 6;
/** Screen px kept free around the 15-minute ring (legend, toast). */
const FIT_PAD = 40;

/** Centre on the station, zoomed so its whole 15-minute ring fits the map box. */
function fitReach(roads: Road[], position: MapPoint, box: HTMLElement) {
  const ring = isochrones(roads, position)[0];
  const zoom = Math.min(
    (box.clientWidth - 2 * FIT_PAD) / (2 * ring.halfWidth),
    (box.clientHeight - 2 * FIT_PAD) / (2 * ring.halfHeight)
  );
  return { center: position, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) };
}

export function SimulasiMap({ className }: { className?: string }) {
  const { mapRef, mapBoxRef, armedType, placeStation, dropTarget, baseline } = useSimulasi();
  const { data } = useSpark();
  // The map is created once with its first view, so wait until the box has a size
  const [initialView, setInitialView] = useState<ReturnType<typeof fitReach> | null>(null);
  useLayoutEffect(() => {
    if (mapBoxRef.current)
      setInitialView(fitReach(data.roads, baseline.position, mapBoxRef.current));
  }, [mapBoxRef, data.roads, baseline.position]);

  return (
    <div
      ref={mapBoxRef}
      className={cn(
        'border-border-default relative overflow-hidden rounded-2xl border',
        armedType && '[&_[role=application]]:cursor-crosshair',
        className
      )}
    >
      {initialView && (
        <MapCanvas
          ref={mapRef}
          initialView={initialView}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          className='absolute inset-0'
          ariaLabel='Peta simulasi lokasi SPKLU'
          guide={GUIDE}
          onBackgroundClick={(point) => {
            if (armedType) placeStation(armedType, point);
          }}
          overlay={
            <>
              <ChangeToast />
              <Legend />
              <ArmedHint />
              <EmptyState />
            </>
          }
        >
          {data.stations.map((s) => (
            <MapMarker key={s.id} at={s.position} className='z-[2]'>
              <span className='flex flex-col items-center' title={`SPKLU ${s.name}`}>
                <PinExisting utilization={s.utilization} />
                <span className='bg-card border-border-default text-text-secondary pointer-events-none absolute top-[30px] left-1/2 -translate-x-1/2 rounded-md border px-1.5 py-0.5 text-xs leading-4 whitespace-nowrap'>
                  {s.name}
                </span>
              </span>
            </MapMarker>
          ))}
          <StationLayer />
        </MapCanvas>
      )}

      {/* Drop target while a card is dragged over the map */}
      <div
        aria-hidden
        className={cn(
          'ring-brand-blue-500 bg-brand-blue-500/8 pointer-events-none absolute inset-0 z-20 flex items-start justify-center rounded-2xl ring-2 transition-opacity duration-150 ring-inset',
          dropTarget ? 'opacity-100' : 'opacity-0'
        )}
      >
        <span
          className={cn(
            'bg-brand-blue-600 mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs leading-4 font-semibold text-white shadow-md transition-transform duration-200 ease-(--ease-out)',
            dropTarget ? 'translate-y-0' : '-translate-y-2'
          )}
        >
          <Icons.pinPlus className='size-3.5' />
          Lepas untuk menempatkan {dropTarget ? STATION_TYPES[dropTarget].label : 'SPKLU'}
        </span>
      </div>
    </div>
  );
}

/** "Skor naik 71 → 78 · setelah …" card with undo; auto-hides, pauses while hovered. */
function ChangeToast() {
  const { note, undo, canUndo, dismissNote } = useSimulasi();
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (!note || paused) return;
    timer.current = setTimeout(dismissNote, NOTE_MS);
    return () => clearTimeout(timer.current);
  }, [note, paused, dismissNote]);

  const tone = useMemo(() => {
    if (!note) return null;
    if (note.to > note.from)
      return { icon: Icons.trendingUp, chip: 'bg-status-ok-bg text-status-ok-text' };
    if (note.to < note.from)
      return { icon: Icons.trendingDown, chip: 'bg-status-critical-bg text-status-critical-text' };
    return { icon: Icons.arrowRight, chip: 'bg-bg-subtle text-text-secondary' };
  }, [note]);

  return (
    <div className='pointer-events-none absolute top-4 left-4 z-10 max-w-[calc(100%-5rem)]'>
      <AnimatePresence mode='popLayout'>
        {note && tone && (
          <motion.div
            key={note.id}
            role='status'
            initial={{ opacity: 0, y: reduce ? 0 : -8, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            className='bg-card border-border-default pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3 py-2.5 shadow-lg'
          >
            <span className={cn('inline-flex rounded-full p-1.5', tone.chip)}>
              <tone.icon className='size-4' />
            </span>
            <span className='min-w-0'>
              <span className='text-text-primary block text-sm leading-5 font-semibold'>
                {headline(note)}
              </span>
              <span className='text-text-secondary block truncate text-xs leading-4'>
                {note.label}
              </span>
            </span>
            {canUndo && (
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={undo}
                className='text-brand-blue-600 hover:bg-brand-blue-50 hover:text-brand-blue-700 ml-1 font-semibold'
              >
                Urungkan
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** After the station is removed: say what to do next, with a one-click way back. */
function EmptyState() {
  const { scenario, armedType, dropTarget, placeStation, mapCenterWorld } = useSimulasi();
  const show = !scenario.placed && !armedType && !dropTarget;
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6 transition-opacity duration-200 ease-(--ease-out)',
        show ? 'opacity-100' : 'opacity-0'
      )}
    >
      <div
        inert={!show}
        className={cn(
          'bg-card border-border-default flex max-w-[300px] flex-col items-center gap-3 rounded-2xl border px-5 py-4 text-center shadow-lg transition-transform duration-200 ease-(--ease-out)',
          show ? 'pointer-events-auto translate-y-0' : 'translate-y-2'
        )}
      >
        <span className='bg-brand-blue-50 text-brand-blue-600 inline-flex size-10 items-center justify-center rounded-full'>
          <Icons.dragDrop className='size-5' />
        </span>
        <span className='flex flex-col gap-1'>
          <span className='text-text-primary text-sm leading-5 font-semibold'>
            Belum ada SPKLU di peta
          </span>
          <span className='text-text-secondary text-[13px] leading-[18px]'>
            Seret salah satu kartu jenis SPKLU dari panel kiri ke lokasi yang ingin dicoba.
          </span>
        </span>
        <Button
          type='button'
          size='sm'
          onClick={() => {
            const at = mapCenterWorld();
            if (at) placeStation(scenario.type, at, 'drop');
          }}
          className='bg-brand-blue-600 hover:bg-brand-blue-700 gap-1.5 text-white'
        >
          <Icons.pinPlus />
          Taruh di tengah peta
        </Button>
      </div>
    </div>
  );
}

function ArmedHint() {
  const { armedType, setArmedType } = useSimulasi();
  return (
    <div
      className={cn(
        'absolute inset-x-0 bottom-4 z-10 flex justify-center transition-[opacity,transform] duration-200 ease-(--ease-out)',
        armedType ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      )}
    >
      <span className='bg-text-primary dark:bg-bg-ground dark:ring-border-strong dark:ring-1 inline-flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-3 text-xs leading-4 font-semibold text-white shadow-lg'>
        <Icons.pinPlus className='size-3.5' />
        Klik peta untuk menempatkan {armedType ? STATION_TYPES[armedType].label : 'SPKLU'}
        <button
          type='button'
          onClick={() => setArmedType(null)}
          className='rounded-full bg-white/15 px-2 py-0.5 hover:bg-white/25'
          tabIndex={armedType ? 0 : -1}
        >
          Batal
        </button>
      </span>
    </div>
  );
}

function swatch(opacity: number) {
  return (
    <span
      aria-hidden
      className='border-brand-teal-600 size-3 rounded-[3px] border'
      style={{ background: `color-mix(in srgb, var(--brand-teal-500) ${opacity}%, transparent)` }}
    />
  );
}

function Legend() {
  return (
    <div className='bg-card border-border-default pointer-events-none absolute bottom-4 left-4 z-10 flex flex-col gap-1.5 rounded-xl border px-3 py-2.5 text-xs leading-4'>
      <p className='text-text-primary font-semibold'>Jangkauan berkendara</p>
      <div className='text-text-secondary flex items-center gap-2.5'>
        <span className='flex items-center gap-1'>{swatch(32)}5</span>
        <span className='flex items-center gap-1'>{swatch(20)}10</span>
        <span className='flex items-center gap-1'>{swatch(10)}15 mnt</span>
      </div>
      <div className='text-text-secondary flex items-center gap-2.5'>
        <span className='flex items-center gap-1'>
          <PinExisting utilization='normal' size='sm' />
          SPKLU ada
        </span>
        <span className='flex items-center gap-1'>
          <PinExisting utilization='padat' size='sm' />
          Padat
        </span>
      </div>
    </div>
  );
}
