'use client';

import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef, useState } from 'react';
import { REC_META, RecBadge } from '../components/badges';
import { SCORE_THRESHOLD } from '../lib/scoring';
import type { Recommendation, ScoredCandidate } from '../types';
import { detailHref, shortName } from './lib';

const MIN = 40;
const MAX = 100;
const TICKS = [40, 55, 70, 85, 100];
const PAD = { left: 36, right: 8, top: 8, bottom: 28 };
const HEIGHT = 340;
/** Labelled (bigger) dots: the top of the ranking. */
const LABELLED = 7;

const pct = (v: number) => (Math.min(MAX, Math.max(MIN, v)) - MIN) / (MAX - MIN);

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(node);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

interface MatrixProps {
  ranked: ScoredCandidate[];
  /** Active recommendation filter; other dots fade. */
  filter: Recommendation | null;
}

/** Matriks peluang: market (y) vs invest (x), split at the 70 line. */
export function OpportunityMatrix({ ranked, filter }: MatrixProps) {
  const router = useRouter();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<string | null>(null);

  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const toX = (v: number) => PAD.left + pct(v) * plotW;
  const toY = (v: number) => PAD.top + (1 - pct(v)) * plotH;
  const t = pct(SCORE_THRESHOLD);
  const active = ranked.find((c) => c.id === hover);

  // Draw low-ranked first so the labelled dots stay on top
  const ordered = ranked.toReversed();

  return (
    <div className='flex flex-col gap-3'>
      <p className='text-text-muted text-xs leading-4'>
        Kanan atas = paling siap dibangun. Garis putus = batas skor {SCORE_THRESHOLD}. Arahkan
        kursor ke titik untuk rinciannya, klik untuk membuka detail.
      </p>
      <div ref={ref} className='relative w-full select-none' style={{ height: HEIGHT }}>
        {/* Quadrants (positioned in %, they never animate) */}
        <div
          aria-hidden
          className='absolute'
          style={{ left: PAD.left, right: PAD.right, top: PAD.top, bottom: PAD.bottom }}
        >
          <div
            className='bg-rec-partner-bg absolute top-0 left-0'
            style={{ width: `${t * 100}%`, height: `${(1 - t) * 100}%` }}
          />
          <div
            className='bg-rec-invest-bg absolute top-0 right-0'
            style={{ width: `${(1 - t) * 100}%`, height: `${(1 - t) * 100}%` }}
          />
          <div
            className='bg-rec-explore-bg absolute bottom-0 left-0 w-full'
            style={{ height: `${t * 100}%` }}
          />
          <div
            className='border-text-muted/60 absolute inset-y-0 border-l-[1.5px] border-dashed'
            style={{ left: `${t * 100}%` }}
          />
          <div
            className='border-text-muted/60 absolute inset-x-0 border-t-[1.5px] border-dashed'
            style={{ top: `${(1 - t) * 100}%` }}
          />
          <QuadrantLabel
            className='text-rec-partner-text top-1.5 left-2'
            title='Partnership'
            note='pasar bagus, ajak mitra'
          />
          <QuadrantLabel
            className='text-rec-invest-text top-1.5'
            style={{ left: `calc(${t * 100}% + 8px)` }}
            title='Invest'
            note='bangun dengan CAPEX PLN'
          />
          <QuadrantLabel
            className='text-rec-explore-text left-2'
            style={{ top: `calc(${(1 - t) * 100}% + 6px)` }}
            title='Explore'
            note='lengkapi data dulu'
          />
        </div>

        {/* Axes */}
        {TICKS.map((v) => (
          <span
            key={`y${v}`}
            aria-hidden
            className='text-text-muted absolute right-[calc(100%-30px)] -translate-y-1/2 text-xs leading-4 tabular-nums'
            style={{ top: toY(v) }}
          >
            {v}
          </span>
        ))}
        {width > 0 &&
          TICKS.map((v) => (
            <span
              key={`x${v}`}
              aria-hidden
              className='text-text-muted absolute bottom-0 -translate-x-1/2 text-xs leading-4 tabular-nums'
              style={{ left: Math.min(toX(v), width - 12) }}
            >
              {v}
            </span>
          ))}

        {/* Dots */}
        {width > 0 &&
          ordered.map((c) => {
            const big = c.rank <= LABELLED;
            const dimmed = filter !== null && c.recommendation !== filter;
            const x = toX(c.investScore);
            const y = toY(c.marketScore);
            const labelLeft = pct(c.investScore) > 0.78;
            return (
              <div
                key={c.id}
                className={cn(
                  'absolute top-0 left-0 transition-[transform,opacity] duration-500 ease-(--ease-in-out) motion-reduce:transition-opacity',
                  dimmed && 'opacity-25',
                  hover === c.id && 'z-10'
                )}
                style={{ transform: `translate(${x}px, ${y}px)` }}
              >
                <button
                  type='button'
                  aria-label={`${c.name}: pasar ${c.marketScore}, investasi ${c.investScore}, skor ${c.score}, ${REC_META[c.recommendation].label}. Buka detail.`}
                  className={cn(
                    'ring-card focus-visible:ring-ring absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 transition-transform duration-150 ease-(--ease-out) outline-none hover:scale-125 focus-visible:ring-[3px] after:absolute after:-inset-1.5',
                    REC_META[c.recommendation].fill,
                    big ? 'size-3.5' : 'size-2.5'
                  )}
                  onPointerEnter={() => setHover(c.id)}
                  onPointerLeave={() => setHover((h) => (h === c.id ? null : h))}
                  onFocus={() => setHover(c.id)}
                  onBlur={() => setHover((h) => (h === c.id ? null : h))}
                  onClick={() => router.push(detailHref(c.id))}
                />
                {(big || hover === c.id) && (
                  <span
                    aria-hidden
                    className={cn(
                      'text-text-primary pointer-events-none absolute -translate-y-1/2 text-xs leading-4 whitespace-nowrap [text-shadow:0_0_3px_var(--card),0_0_3px_var(--card)]',
                      labelLeft ? 'right-2.5' : 'left-2.5'
                    )}
                  >
                    {shortName(c.name)}
                  </span>
                )}
              </div>
            );
          })}

        {/* Tooltip */}
        {active && width > 0 && (
          <div
            role='tooltip'
            className='bg-popover border-border-default animate-in fade-in zoom-in-95 pointer-events-none absolute top-0 left-0 z-20 w-56 rounded-xl border p-3 shadow-lg duration-150'
            style={{
              transform: `translate(${Math.min(Math.max(toX(active.investScore) - 112, 0), width - 224)}px, ${
                toY(active.marketScore) > 150
                  ? toY(active.marketScore) - 112
                  : toY(active.marketScore) + 16
              }px)`
            }}
          >
            <div className='flex items-start justify-between gap-2'>
              <p className='text-text-primary text-sm leading-5 font-semibold'>{active.name}</p>
              <span className='text-text-primary text-sm leading-5 font-bold tabular-nums'>
                {active.score}
              </span>
            </div>
            <p className='text-text-muted mt-0.5 text-xs leading-4'>
              #{active.rank} · pasar {active.marketScore} · investasi {active.investScore}
            </p>
            <RecBadge value={active.recommendation} className='mt-2' />
          </div>
        )}
      </div>
      <div className='text-text-secondary flex flex-wrap items-center justify-between gap-2 text-xs leading-4 font-semibold'>
        <span>↑ Daya tarik pasar</span>
        <span className='text-text-muted flex items-center gap-1.5 font-normal'>
          <span aria-hidden className='bg-rec-optimize ring-card size-2.5 rounded-full ring-2' />
          SPKLU eksisting (Optimize)
        </span>
        <span>Kesiapan investasi →</span>
      </div>
    </div>
  );
}

interface QuadrantLabelProps {
  title: string;
  note: string;
  className?: string;
  style?: React.CSSProperties;
}

function QuadrantLabel({ title, note, className, style }: QuadrantLabelProps) {
  return (
    <div className={cn('absolute text-xs leading-4', className)} style={style}>
      <p className='font-semibold'>{title}</p>
      <p className='text-text-muted'>{note}</p>
    </div>
  );
}
