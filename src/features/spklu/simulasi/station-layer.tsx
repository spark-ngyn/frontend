'use client';

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue
} from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { BASEMAP, MapMarker, useMapScale } from '../components/map-canvas';
import { PinCandidate } from '../components/pins';
import { getFeeder } from '../lib/dataset';
import { useSpark } from '../store';
import type { MapPoint } from '../types';
import { isochrones, type Isochrone } from './isochrones';
import { STATION_TYPES, clampToBounds, formatMeters, placeOf } from './model';
import { useSimulasi } from './simulasi-context';

const SETTLE = { type: 'spring', duration: 0.4, bounce: 0.2 } as const;
const MOVE = { type: 'spring', duration: 0.5, bounce: 0 } as const;
const KEY_STEP = 8;

/** Friction past the placeable area instead of a hard wall. */
function damp(v: number, min: number, max: number) {
  return v < min ? min - (min - v) * 0.25 : v > max ? max + (v - max) * 0.25 : v;
}

/**
 * Everything that travels with the simulated station: drive-time isochrones, the dotted
 * connector to the nearest feeder, the draggable pin and its tooltip. Position lives in two
 * motion values so the pin follows the pointer with no React render per frame; the model
 * recomputes at most once per animation frame through setLivePosition.
 */
export function StationLayer() {
  const {
    scenario,
    effective,
    result,
    commit,
    dragging,
    setDragging,
    setLivePosition,
    lastSource,
    pinned,
    removeStation,
    bounds
  } = useSimulasi();
  const { data } = useSpark();
  const reduce = useReducedMotion();
  const scale = useMapScale();
  const inverse = useTransform(scale, (k) => 1 / k);
  const x = useMotionValue(scenario.position.x);
  const y = useMotionValue(scenario.position.y);
  const lift = useMotionValue(0);
  const fx = useMotionValue(result.feeder.point.x);
  const fy = useMotionValue(result.feeder.point.y);
  const connector = useTransform([x, y, fx, fy], ([a, b, c, d]) => `M${a} ${b}L${c} ${d}`);
  const liftScale = useTransform(lift, [0, 1], [1, 1.12]);
  const liftY = useTransform(lift, [0, 1], [0, -6]);
  const drag = useRef<{
    id: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    k: number;
    moved: boolean;
  } | null>(null);
  const frame = useRef(0);
  const [hover, setHoverNow] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Pin and its remove button share one hover; a short grace period lets the pointer travel
  // from one to the other without the button vanishing under it.
  const setHover = (v: boolean) => {
    clearTimeout(hoverTimer.current);
    if (v) setHoverNow(true);
    else hoverTimer.current = setTimeout(() => setHoverNow(false), 160);
  };
  const [focused, setFocused] = useState(false);
  const [intro, setIntro] = useState(true);
  const rings = useMemo(
    () => isochrones(data.roads, effective.position),
    [data.roads, effective.position]
  );

  // The tooltip introduces the gesture for a few seconds, then shows on hover/focus/drag only.
  // The pin also hops twice at the start, so it reads as something that can be picked up.
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 7000);
    if (reduce) return () => clearTimeout(t);
    let hop: ReturnType<typeof animate> | undefined;
    const h = setTimeout(() => {
      hop = animate(lift, [0, 0.55, 0, 0.35, 0], { duration: 1.1, ease: 'easeInOut' });
    }, 1200);
    return () => {
      clearTimeout(t);
      clearTimeout(h);
      hop?.stop();
    };
  }, [reduce, lift]);

  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  // External position changes (undo, reset, placing a card) glide the station over
  useEffect(() => {
    if (drag.current) return;
    const { x: tx, y: ty } = scenario.position;
    if (Math.abs(x.get() - tx) < 0.5 && Math.abs(y.get() - ty) < 0.5) return;
    if (reduce || lastSource.current !== 'pointer') {
      x.set(tx);
      y.set(ty);
      // A card dropped on the map lands where it was let go, with a small settle
      if (!reduce && lastSource.current === 'drop') {
        lift.set(1);
        const l = animate(lift, 0, SETTLE);
        return () => l.stop();
      }
      return;
    }
    const a = animate(x, tx, MOVE);
    const b = animate(y, ty, MOVE);
    return () => {
      a.stop();
      b.stop();
    };
  }, [scenario.position, reduce, lastSource, x, y, lift]);

  useEffect(() => {
    fx.set(result.feeder.point.x);
    fy.set(result.feeder.point.y);
  }, [result.feeder.point, fx, fy]);

  const scheduleLive = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      setLivePosition(clampToBounds({ x: x.get(), y: y.get() }, bounds));
    });
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (drag.current || e.button !== 0) return; // ignore extra fingers mid-drag
    e.currentTarget.setPointerCapture(e.pointerId);
    x.stop();
    y.stop();
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: x.get(),
      originY: y.get(),
      k: scale.get(),
      moved: false
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = (e.clientX - d.startX) / d.k;
    const dy = (e.clientY - d.startY) / d.k;
    if (!d.moved) {
      if (Math.hypot(dx, dy) * d.k < 3) return;
      d.moved = true;
      setDragging(true);
      setIntro(false);
      if (reduce) lift.set(1);
      else animate(lift, 1, { duration: 0.15, ease: [0.23, 1, 0.32, 1] });
    }
    x.set(damp(d.originX + dx, bounds.x0, bounds.x1));
    y.set(damp(d.originY + dy, bounds.y0, bounds.y1));
    scheduleLive();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const target = clampToBounds({ x: x.get(), y: y.get() }, bounds);
    // Settle: drop the lift with a small spring, pull back inside the bounds if overshot
    if (reduce) {
      lift.set(0);
      x.set(target.x);
      y.set(target.y);
    } else {
      animate(lift, 0, SETTLE);
      animate(x, target.x, SETTLE);
      animate(y, target.y, SETTLE);
    }
    setDragging(false);
    setLivePosition(null);
    commit(
      { ...scenario, position: target },
      `setelah SPKLU digeser ke ${placeOf(data, target).label}`
    );
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeStation();
      return;
    }
    const step = e.shiftKey ? KEY_STEP * 4 : KEY_STEP;
    const delta: Record<string, MapPoint> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step }
    };
    const dv = delta[e.key];
    if (!dv) return;
    e.preventDefault();
    const target = clampToBounds(
      { x: scenario.position.x + dv.x, y: scenario.position.y + dv.y },
      bounds
    );
    commit(
      { ...scenario, position: target },
      `setelah SPKLU digeser ke ${placeOf(data, target).label}`,
      {
        coalesce: 'key-move',
        source: 'keyboard'
      }
    );
  };

  const meta = STATION_TYPES[scenario.type];
  const showTip = intro || hover || focused || dragging;
  const showRemove = (intro || hover || focused) && !dragging;
  const feeder = getFeeder(data, result.feeder.id);
  const feederTone =
    result.feeder.status === 'ok'
      ? 'var(--status-ok)'
      : result.feeder.status === 'warn'
        ? 'var(--status-warn)'
        : 'var(--status-critical)';

  const pinnedMarker = pinned && (
    <MapMarker at={pinned.scenario.position} anchor='bottom' interactive={false} className='z-[3]'>
      <span className='flex flex-col items-center opacity-60 saturate-50'>
        <span className='bg-text-primary dark:bg-bg-ground mb-1 rounded-md px-1.5 py-0.5 text-[11px] leading-[14px] font-semibold whitespace-nowrap text-white'>
          Titik A · {pinned.score}
        </span>
        <PinCandidate score={pinned.score} recommendation={pinned.result.recommendation} />
      </span>
    </MapMarker>
  );

  // Removed from the map: only the pinned comparison point (if any) stays
  if (!scenario.placed) return pinnedMarker || null;

  return (
    <>
      {/* Nearest feeder + dotted connector (world px) */}
      <svg
        aria-hidden
        width={BASEMAP.width}
        height={BASEMAP.height}
        viewBox={`0 0 ${BASEMAP.width} ${BASEMAP.height}`}
        className='pointer-events-none absolute inset-0 overflow-visible'
      >
        {feeder && (
          <g>
            <polyline
              points={feeder.path.map((p) => `${p.x},${p.y}`).join(' ')}
              fill='none'
              stroke='var(--bg-surface)'
              strokeWidth={7}
              strokeLinecap='round'
              strokeLinejoin='round'
              vectorEffect='non-scaling-stroke'
            />
            <polyline
              points={feeder.path.map((p) => `${p.x},${p.y}`).join(' ')}
              fill='none'
              stroke={feederTone}
              strokeWidth={4}
              strokeLinecap='round'
              strokeLinejoin='round'
              vectorEffect='non-scaling-stroke'
              className='transition-[stroke] duration-300'
            />
          </g>
        )}
        <motion.path
          d={connector}
          fill='none'
          stroke='var(--text-primary)'
          strokeWidth={1.25}
          strokeDasharray='3 3.5'
          vectorEffect='non-scaling-stroke'
        />
      </svg>

      <Isochrones x={x} y={y} rings={rings} inverse={inverse} />

      {/* Feeder label at the connection point */}
      <MapMarker at={result.feeder.point} interactive={false} className='z-[2]'>
        <span className='bg-card border-border-default text-text-primary relative top-[25px] inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs leading-4 whitespace-nowrap shadow-sm'>
          <span
            aria-hidden
            className='size-[7px] rounded-full'
            style={{ background: feederTone }}
          />
          Penyulang {result.feeder.name} · {formatMeters(result.feeder.meters)}
        </span>
      </MapMarker>

      {pinnedMarker}

      {/* The station itself: fixed on-screen size, world position */}
      <motion.div className='absolute top-0 left-0 z-[4]' style={{ x, y }}>
        <motion.div style={{ scale: inverse, originX: 0, originY: 0 }}>
          <span
            aria-hidden
            className={cn(
              'border-brand-blue-500 bg-brand-blue-500/15 absolute size-16 -translate-1/2 rounded-full border-[1.5px] border-dashed transition-opacity duration-200',
              dragging && 'opacity-60'
            )}
          />
          <span
            aria-hidden
            className='border-brand-blue-500/60 absolute size-16 -translate-1/2 animate-[ping_2.4s_cubic-bezier(0.23,1,0.32,1)_infinite] rounded-full border motion-reduce:hidden'
          />
          <motion.button
            type='button'
            data-map-interactive
            aria-label={`${meta.label}, ${result.machines} mesin, skor ${result.score}, di ${result.place.label}. Seret atau pakai tombol panah untuk memindahkan, tombol Delete untuk menghapus.`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={onKeyDown}
            className={cn(
              'focus-visible:ring-ring/60 pointer-events-auto absolute -translate-x-1/2 -translate-y-full touch-none rounded-lg outline-none focus-visible:ring-3',
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            )}
          >
            <motion.span className='block origin-bottom' style={{ scale: liftScale, y: liftY }}>
              <PinCandidate
                score={result.score}
                recommendation={result.recommendation}
                className={cn(
                  'transition-[filter] duration-200',
                  dragging && 'drop-shadow-[0_8px_12px_rgb(18_34_54/0.3)]'
                )}
              />
            </motion.span>
          </motion.button>

          <div
            role='tooltip'
            className={cn(
              'bg-text-primary dark:bg-bg-ground dark:ring-border-strong dark:ring-1 pointer-events-none absolute right-[22px] bottom-[26px] flex flex-col gap-0.5 rounded-[10px] px-2.5 py-2 text-xs leading-4 whitespace-nowrap shadow-lg transition-[opacity,transform] duration-200 ease-(--ease-out) motion-reduce:transition-opacity',
              showTip ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0 duration-150'
            )}
          >
            <span className='font-semibold text-white'>
              {meta.label} · {result.machines} mesin
            </span>
            <span className='text-white/70'>{result.place.label}</span>
            <span className='text-brand-yellow mt-0.5 flex items-center gap-1 font-medium'>
              <Icons.move className='size-3' />
              {dragging ? 'Lepas untuk menghitung ulang' : 'Seret untuk coba lokasi lain'}
            </span>
            {!dragging && (
              <span className='flex items-center gap-1 text-white/70'>
                <Icons.trash className='size-3' />
                Tombol × untuk menghapus
              </span>
            )}
          </div>

          {/* Remove: sits on the pin's top-right corner, appears with the hover */}
          <button
            type='button'
            data-map-interactive
            aria-label={`Hapus ${meta.label} dari peta`}
            title='Hapus dari peta'
            tabIndex={showRemove ? 0 : -1}
            onClick={removeStation}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={cn(
              'bg-card text-text-secondary border-border-strong hover:bg-status-critical hover:text-white hover:border-status-critical focus-visible:ring-ring/60 absolute bottom-[22px] left-[14px] inline-flex size-[22px] items-center justify-center rounded-full border shadow-md outline-none transition-[opacity,scale,background-color,color] duration-150 ease-(--ease-out) focus-visible:ring-3 active:scale-90',
              showRemove
                ? 'pointer-events-auto scale-100 opacity-100'
                : 'pointer-events-none scale-75 opacity-0'
            )}
          >
            <Icons.close className='size-3.5' />
          </button>
        </motion.div>
      </motion.div>
    </>
  );
}

/** Drive-time rings, relative to the station so they glide with it; never take the pointer. */
function Isochrones({
  x,
  y,
  rings,
  inverse
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  rings: Isochrone[];
  inverse: MotionValue<number>;
}) {
  return (
    <motion.div
      aria-hidden
      className='pointer-events-none absolute top-0 left-0 z-[1]'
      style={{ x, y }}
    >
      <svg
        width={1}
        height={1}
        className='pointer-events-none absolute top-0 left-0 overflow-visible'
      >
        {rings.map((iso) => (
          <path
            key={iso.minutes}
            d={iso.path}
            fill='var(--brand-teal-500)'
            fillOpacity={iso.fillOpacity}
            stroke='var(--brand-teal-600)'
            strokeWidth={1.5}
            strokeDasharray={iso.dashed ? '5 4' : undefined}
            vectorEffect='non-scaling-stroke'
          />
        ))}
      </svg>
      {rings.map((iso) => (
        <div
          key={iso.minutes}
          className='absolute top-0 left-0'
          style={{ transform: `translateY(${iso.labelY}px)` }}
        >
          <motion.div style={{ scale: inverse, originX: 0, originY: 0 }}>
            <span className='bg-card border-brand-teal-500 text-brand-teal-600 absolute -translate-1/2 rounded-full border px-2 py-0.5 text-xs leading-4 font-semibold whitespace-nowrap'>
              {iso.minutes} mnt
            </span>
          </motion.div>
        </div>
      ))}
    </motion.div>
  );
}
