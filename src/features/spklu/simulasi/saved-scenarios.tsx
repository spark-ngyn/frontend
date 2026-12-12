'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatNumber } from '../lib/format';
import { STATION_TYPES, sameScenario } from './model';
import { useSimulasi } from './simulasi-context';

/** In-page list filled by "Simpan skenario"; load one back or drop it. */
export function SavedScenarios() {
  const { saved, scenario, loadSaved, removeSaved } = useSimulasi();
  return (
    <AnimatePresence initial={false}>
      {saved.length > 0 && (
        <motion.section
          aria-label='Skenario tersimpan'
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
          className='bg-card border-border-default rounded-2xl border p-4'
        >
          <h2 className='text-text-primary mb-3 text-sm leading-5 font-semibold'>
            Skenario tersimpan <span className='text-text-muted font-normal'>({saved.length})</span>
          </h2>
          <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
            <AnimatePresence initial={false} mode='popLayout'>
              {saved.map((s) => {
                const current = sameScenario(s.scenario, scenario);
                return (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200',
                      current ? 'border-brand-blue-500 bg-brand-blue-50' : 'border-border-default'
                    )}
                  >
                    <span className='bg-bg-subtle text-text-primary inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-base font-bold tabular-nums'>
                      {s.score}
                    </span>
                    <div className='min-w-0 flex-1 text-xs leading-4'>
                      <p className='text-text-primary font-semibold'>
                        {s.name}
                        {current && (
                          <span className='text-brand-blue-700 font-normal'> · aktif</span>
                        )}
                      </p>
                      <p className='text-text-secondary truncate'>{s.place}</p>
                      <p className='text-text-muted'>
                        {STATION_TYPES[s.scenario.type].label} · {s.scenario.dc} DC +{' '}
                        {s.scenario.ac} AC · balik modal{' '}
                        {Number.isFinite(s.paybackYears)
                          ? `${formatNumber(s.paybackYears, 1)} th`
                          : '—'}
                      </p>
                    </div>
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      disabled={current}
                      onClick={() => loadSaved(s.id)}
                      className='border-border-strong'
                    >
                      Muat
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon-sm'
                      aria-label={`Hapus ${s.name}`}
                      onClick={() => removeSaved(s.id)}
                      className='text-text-muted hover:text-status-critical-text'
                    >
                      <Icons.trash />
                    </Button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
