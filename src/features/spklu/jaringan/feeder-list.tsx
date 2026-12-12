'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GRID_META } from '../components/badges';
import { Meter } from '../components/meter';
import { Panel } from '../components/panel';
import { SAFE_LOAD_PCT, feederStatus } from '../data/network';
import { formatPercent } from '../lib/format';
import type { Feeder } from '../types';
import { STATUS_META, feederNote } from './lib';

const NOTE_TONE = {
  critical: 'text-status-critical-text',
  warn: 'text-status-warn-text',
  muted: 'text-text-secondary'
} as const;

interface FeederListProps {
  feeders: Feeder[];
  selectedId: string;
  onSelect: (id: string) => void;
  filtered: boolean;
  className?: string;
}

/** Daftar penyulang, most loaded first. A radio group: ↑/↓ moves the selection. */
export function FeederList({
  feeders,
  selectedId,
  onSelect,
  filtered,
  className
}: FeederListProps) {
  const reduce = useReducedMotion();

  return (
    <Panel
      title='Daftar penyulang'
      description={
        filtered
          ? `${feeders.length} penyulang sesuai saringan, dari yang paling penuh`
          : 'Diurutkan dari yang paling penuh'
      }
      className={cn('flex flex-col', className)}
    >
      <RadioGroup
        aria-label='Penyulang'
        value={selectedId}
        onValueChange={(v) => onSelect(String(v))}
        className='flex flex-col gap-1.5'
      >
        <AnimatePresence initial={false} mode='popLayout'>
          {feeders.map((f) => {
            const status = feederStatus(f.loadPct);
            const note = feederNote(f);
            const id = `penyulang-${f.id}`;
            return (
              <motion.label
                key={f.id}
                htmlFor={id}
                layout={!reduce}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', duration: 0.35, bounce: 0 }}
                className='border-border-default bg-card has-data-checked:border-primary has-data-checked:bg-primary/5 hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors duration-150 ease-(--ease-out)'
              >
                <RadioGroupItem
                  id={id}
                  value={f.id}
                  aria-label={`${f.name}, ${f.substation}, beban ${f.loadPct}%. ${note.text}`}
                  className='mt-0.5'
                />
                <span className='flex min-w-0 flex-1 flex-col gap-2'>
                  <span className='flex w-full items-center gap-2'>
                    <span className='flex min-w-0 flex-1 items-baseline gap-1.5'>
                      <span className='text-text-primary truncate text-sm leading-5 font-semibold'>
                        {f.name}
                      </span>
                      <span className='text-text-muted truncate text-xs leading-4'>
                        {f.substation}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 text-sm leading-5 font-semibold tabular-nums',
                        STATUS_META[status].tileText
                      )}
                    >
                      {formatPercent(f.loadPct)}
                    </span>
                  </span>
                  <Meter
                    value={f.loadPct}
                    marker={SAFE_LOAD_PCT}
                    label={`Beban ${f.name} ${f.loadPct}%, batas aman ${SAFE_LOAD_PCT}%`}
                    className='bg-bg-ground h-2.5 w-full'
                    fillClassName={cn('rounded-none', GRID_META[status].fill)}
                  />
                  <span className={cn('text-xs leading-4', NOTE_TONE[note.tone])}>{note.text}</span>
                </span>
              </motion.label>
            );
          })}
        </AnimatePresence>
      </RadioGroup>
    </Panel>
  );
}
