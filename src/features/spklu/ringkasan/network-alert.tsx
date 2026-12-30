'use client';

import Link from 'next/link';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { SAFE_LOAD_PCT } from '../lib/grid';
import { useSpark } from '../store';
import type { Notification } from '../types';

interface NetworkAlertProps {
  /** Feeders over the safe-load line, fullest first (at least one). */
  critical: Notification[];
  /** How many more are close to it. */
  nearCount: number;
  onDismiss: () => void;
}

/** Red banner: a feeder has crossed the safe-load line. */
export function NetworkAlert({ critical, nearCount, onDismiss }: NetworkAlertProps) {
  const { openArea } = useSpark();
  const [worst] = critical;
  const others = [
    critical.length > 1 && `${critical.length - 1} penyulang lain juga melewati batas`,
    nearCount > 0 && `${nearCount} penyulang mendekati batas`
  ].filter(Boolean);
  return (
    <div
      role='alert'
      className='bg-status-critical-bg flex items-center gap-3 rounded-xl py-3 pr-2 pl-4 max-sm:flex-wrap'
    >
      <span className='bg-card flex shrink-0 items-center rounded-full p-1.5'>
        <Icons.warning className='text-status-critical size-[18px]' />
      </span>
      <div className='min-w-0 flex-1 max-sm:basis-2/3'>
        <p className='text-status-critical-text text-sm leading-5 font-semibold'>
          {worst.title}, melewati batas aman {SAFE_LOAD_PCT}%
        </p>
        <p className='text-text-primary text-xs leading-4'>
          {worst.body}
          {others.length > 0 && ` ${others.join(', ')}.`}
        </p>
      </div>
      <Link
        href='/dashboard/jaringan'
        onClick={() => openArea(worst.region)}
        className='group/link text-brand-blue-600 focus-visible:ring-ring/50 inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs leading-4 font-semibold outline-none hover:underline focus-visible:ring-3'
      >
        Lihat jaringan
        <Icons.arrowRight className='size-4 transition-transform duration-200 ease-(--ease-out) group-hover/link:translate-x-0.5' />
      </Link>
      <Button
        variant='ghost'
        size='icon'
        onClick={onDismiss}
        aria-label='Tutup peringatan'
        className='text-status-critical-text hover:bg-card/70 hover:text-status-critical-text shrink-0'
      >
        <Icons.close className='size-4' />
      </Button>
    </div>
  );
}
