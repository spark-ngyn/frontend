'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { REC_META } from '../components/badges';
import { Panel } from '../components/panel';
import { rankCandidates } from '../lib/scoring';
import { countByRec } from '../peringkat/lib';
import { useSpark } from '../store';
import { DECISIONS } from './data';

const REC_TEXT = {
  invest: 'text-rec-invest-text',
  partnership: 'text-rec-partner-text',
  optimize: 'text-rec-optimize-text',
  explore: 'text-rec-explore-text'
} as const;

/** Every area's candidates by recommendation, with the user's own weights. 2×2 tiles; each opens the ranking filtered to that recommendation. */
export function DecisionsPanel() {
  const { data, weights } = useSpark();
  const counts = useMemo(
    () => countByRec(rankCandidates(data.candidates, weights)),
    [data.candidates, weights]
  );
  return (
    <Panel
      title='Keputusan bulan ini'
      description={`Hasil penilaian ${data.candidates.length} lokasi & SPKLU di ${data.regions.length} UP3`}
    >
      <div className='grid grid-cols-2 gap-2.5'>
        {DECISIONS.map((d) => (
          <Link
            key={d.rec}
            href={`/dashboard/peringkat?rek=${d.rec}`}
            aria-label={`${REC_META[d.rec].label}: ${counts[d.rec]} ${d.unit}. Lihat di peringkat`}
            className='group/tile bg-bg-subtle hover:bg-brand-blue-50 focus-visible:ring-ring/50 relative flex flex-col gap-1 rounded-xl p-3.5 outline-none transition-colors duration-150 focus-visible:ring-3'
          >
            <span className={cn('text-xs leading-4 font-semibold', REC_TEXT[d.rec])}>
              {REC_META[d.rec].label}
            </span>
            <span className='flex items-end gap-1 whitespace-nowrap'>
              <span className='text-text-primary text-[30px] leading-9 font-bold tracking-[-0.02em] tabular-nums'>
                {counts[d.rec]}
              </span>
              <span className='text-text-secondary text-sm leading-5'>{d.unit}</span>
            </span>
            <span className='text-text-secondary text-xs leading-4'>{d.note}</span>
            <Icons.arrowUpRight
              aria-hidden
              className='text-brand-blue-600 absolute top-3 right-3 size-4 opacity-0 transition-[opacity,transform] duration-200 ease-(--ease-out) group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100'
            />
          </Link>
        ))}
      </div>
    </Panel>
  );
}
