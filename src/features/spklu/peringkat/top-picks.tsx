'use client';

import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { AnimatedNumber } from '../components/animated-number';
import { RecBadge } from '../components/badges';
import { MapCanvas, MapMarker } from '../components/map-canvas';
import { PinCandidate } from '../components/pins';
import { formatNumber, formatRupiahBillion } from '../lib/format';
import type { ScoredCandidate } from '../types';
import { REC_TEXT, detailHref, subtitle } from './lib';

// Still map per pick: zoomed to street level with the pin a little below centre, like the
// Figma thumbnails (pin tip 72 px from the top of a 120 px strip).
const THUMB_ZOOM = 2.5;
const THUMB_HEIGHT = 120;
const PIN_TIP_Y = 72;

const CATCHMENT: Record<ScoredCandidate['recommendation'], string> = {
  invest: 'border-rec-invest bg-rec-invest/10',
  partnership: 'border-rec-partner bg-rec-partner/10',
  optimize: 'border-rec-optimize bg-rec-optimize/10',
  explore: 'border-rec-explore bg-rec-explore/10'
};

function MapThumb({ candidate }: { candidate: ScoredCandidate }) {
  const { x, y } = candidate.position;
  const center = { x, y: y - (PIN_TIP_Y - THUMB_HEIGHT / 2) / THUMB_ZOOM };
  return (
    <MapCanvas
      interactive={false}
      initialView={{ center, zoom: THUMB_ZOOM }}
      ariaLabel={`Peta lokasi ${candidate.name}`}
      className='h-[120px] shrink-0'
      overlay={
        <>
          <span className='bg-text-primary text-card absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 text-xs leading-4 font-semibold'>
            #{candidate.rank}
          </span>
          <RecBadge value={candidate.recommendation} className='absolute top-3 right-3 z-10' />
        </>
      }
    >
      {/* Jangkauan 10 menit (illustrative, fixed on-screen size) */}
      <MapMarker at={candidate.position} interactive={false}>
        <div
          aria-hidden
          className={cn(
            'h-24 w-[130px] rounded-full border-[1.5px] border-dashed',
            CATCHMENT[candidate.recommendation]
          )}
        />
      </MapMarker>
      <MapMarker at={candidate.position} anchor='bottom' interactive={false}>
        <PinCandidate score={candidate.score} recommendation={candidate.recommendation} />
      </MapMarker>
    </MapCanvas>
  );
}

function PickCard({ candidate, primary }: { candidate: ScoredCandidate; primary: boolean }) {
  return (
    <article
      className={cn(
        'bg-card flex h-full flex-col overflow-hidden rounded-2xl border',
        primary
          ? 'border-brand-blue-500 border-[1.5px] shadow-[0_8px_24px_-6px_rgb(0_94_158/0.12)]'
          : 'border-border-default'
      )}
    >
      <MapThumb candidate={candidate} />
      <div className='flex flex-1 flex-col gap-3.5 p-4'>
        <div className='flex items-start gap-3'>
          <div className='min-w-0 flex-1'>
            <h3 className='text-text-primary truncate text-base leading-[22px] font-bold tracking-[-0.005em]'>
              {candidate.name}
            </h3>
            <p className='text-text-muted mt-0.5 truncate text-xs leading-4'>
              {subtitle(candidate)}
            </p>
          </div>
          <p className='flex shrink-0 items-end gap-0.5'>
            <AnimatedNumber
              value={candidate.score}
              className={cn(
                'text-[30px] leading-9 font-bold tracking-[-0.02em]',
                REC_TEXT[candidate.recommendation]
              )}
            />
            <span className='text-text-muted text-xs leading-4'>/100</span>
          </p>
        </div>
        <p className='bg-brand-blue-50 text-brand-blue-700 flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-xs leading-4'>
          <Icons.sparkles className='size-4 shrink-0' />
          {candidate.highlight}
        </p>
        <ul className='text-text-primary flex flex-col gap-2.5 text-xs leading-4'>
          <li className='flex items-center gap-2'>
            <Icons.car className='text-text-secondary size-4 shrink-0' />
            {formatNumber(candidate.evWithin10Min)} mobil listrik dalam 10 menit
          </li>
          <li className='flex items-center gap-2'>
            <Icons.wallet className='text-text-secondary size-4 shrink-0' />
            Modal {formatRupiahBillion(candidate.capexBillion)} · balik modal{' '}
            {formatNumber(candidate.paybackYears, 1)} tahun
          </li>
        </ul>
        <Link
          href={detailHref(candidate.id)}
          className={cn(
            buttonVariants({ variant: primary ? 'default' : 'outline' }),
            'mt-auto h-9 w-full text-sm font-semibold'
          )}
        >
          Lihat detail
          <Icons.arrowRight data-icon='inline-end' />
        </Link>
      </div>
    </article>
  );
}

export function TopPicks({ ranked }: { ranked: ScoredCandidate[] }) {
  const reduce = useReducedMotion();
  const top = ranked.slice(0, 3);
  return (
    <section aria-labelledby='top-picks-title' className='flex flex-col gap-3'>
      <h2
        id='top-picks-title'
        className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
      >
        3 lokasi paling layak bulan ini
      </h2>
      <ol className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        <AnimatePresence initial={false} mode='popLayout'>
          {top.map((c, i) => (
            <motion.li
              key={c.id}
              layout={!reduce}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              transition={{ duration: 0.35, ease: [0.77, 0, 0.175, 1] }}
            >
              <PickCard candidate={c} primary={i === 0} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}
