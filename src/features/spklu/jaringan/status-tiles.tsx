'use client';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { feederStatus } from '../data/network';
import type { Feeder, GridStatus } from '../types';
import { STATUS_META } from './lib';

const ALL = 'all';
const ORDER: GridStatus[] = ['ok', 'warn', 'critical'];
const NOUN: Record<GridStatus, string> = { ok: 'aman', warn: 'waspada', critical: 'penuh' };
const HINT: Record<GridStatus, string> = {
  ok: 'beban di bawah 60%',
  warn: 'beban 60–80%',
  critical: 'beban di atas 80%'
};
/** Tile colours, hover and pressed included (they override the toggle's grey states). */
const TONE: Record<GridStatus | typeof ALL, string> = {
  all: 'bg-card hover:bg-card aria-pressed:bg-card border-border-default data-pressed:border-text-primary',
  ok: 'bg-status-ok-bg hover:bg-status-ok-bg aria-pressed:bg-status-ok-bg data-pressed:border-status-ok-text',
  warn: 'bg-status-warn-bg hover:bg-status-warn-bg aria-pressed:bg-status-warn-bg data-pressed:border-status-warn-text',
  critical:
    'bg-status-critical-bg hover:bg-status-critical-bg aria-pressed:bg-status-critical-bg data-pressed:border-status-critical-text'
};

interface StatusTilesProps {
  /** The UP3 area's feeders. */
  feeders: Feeder[];
  filter: GridStatus | null;
  onFilterChange: (filter: GridStatus | null) => void;
}

/** Ringkasan status: total plus one filter per load band, as one single-choice toggle group. */
export function StatusTiles({ feeders, filter, onFilterChange }: StatusTilesProps) {
  const count = (s: GridStatus) => feeders.filter((f) => feederStatus(f.loadPct) === s).length;
  const substations = new Set(feeders.map((f) => f.substation)).size;
  const tile = (key: GridStatus | typeof ALL) =>
    cn(
      'h-auto min-w-0 justify-start gap-3.5 rounded-[14px] border-[1.5px] border-transparent px-4 py-3.5 text-left whitespace-normal',
      'transition-[opacity,box-shadow,border-color] duration-200 ease-(--ease-out) hover:shadow-sm',
      TONE[key],
      filter !== null && (filter === key ? '' : 'opacity-60 hover:opacity-100')
    );

  return (
    <ToggleGroup
      aria-label='Saring penyulang menurut status'
      value={[filter ?? ALL]}
      // Pressing the active band again clears the filter (an empty value means "semua").
      onValueChange={(v) => onFilterChange(v[0] && v[0] !== ALL ? (v[0] as GridStatus) : null)}
      className='mb-5 grid w-full grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4'
    >
      <ToggleGroupItem value={ALL} className={tile(ALL)}>
        <Count className='text-text-primary'>{feeders.length}</Count>
        <span className='min-w-0 flex-1'>
          <span className='text-text-primary block text-sm leading-5 font-semibold'>
            penyulang dipantau
          </span>
          <span className='text-text-secondary block text-xs leading-4 font-normal'>
            {filter ? 'klik untuk tampilkan semua' : `dari ${substations} gardu induk`}
          </span>
        </span>
      </ToggleGroupItem>

      {ORDER.map((s) => {
        const meta = STATUS_META[s];
        const active = filter === s;
        return (
          <ToggleGroupItem
            key={s}
            value={s}
            aria-label={`${count(s)} penyulang ${NOUN[s]}, ${HINT[s]}. ${active ? 'Hapus saringan' : 'Tampilkan hanya ini'}`}
            className={tile(s)}
          >
            <Count className={meta.tileText}>{count(s)}</Count>
            <span className='min-w-0 flex-1'>
              <span className={cn('block text-sm leading-5 font-semibold', meta.tileText)}>
                {NOUN[s]}
              </span>
              <span className='text-text-secondary block text-xs leading-4 font-normal'>
                {HINT[s]}
              </span>
            </span>
            {active && (
              <span
                aria-hidden
                className={cn(
                  'bg-card/70 rounded-full px-2 py-0.5 text-[11px] leading-4 font-semibold',
                  meta.tileText
                )}
              >
                Disaring
              </span>
            )}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

function Count({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn('text-[30px] leading-9 font-bold tracking-[-0.02em] tabular-nums', className)}
    >
      {children}
    </span>
  );
}
