'use client';

import { useInView } from 'motion/react';
import Image from 'next/image';
import { useRef } from 'react';
import { Icons } from '@/components/icons';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { RecBadge } from '../components/badges';
import { Meter } from '../components/meter';
import { provinceName } from '../lib/dataset';
import { formatNumber } from '../lib/format';
import { useSpark } from '../store';
import { useRingkasanPeriod } from './period-context';

interface PriorityListProps {
  selectedId: string | null;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

/** Priority kab/kota: rows stay in sync with the map selection. */
export function PriorityList({ selectedId, hoveredId, onHover, onSelect }: PriorityListProps) {
  const { data } = useSpark();
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <ol ref={ref} className='flex flex-col'>
      {data.priorityAreas.map((region, i) => {
        const rank = i + 1;
        const selected = selectedId === region.id;
        const lead = rank === 1;
        return (
          <li key={region.id} className='border-border-default border-b last:border-b-0'>
            <Toggle
              pressed={selected}
              onPressedChange={(pressed) => onSelect(pressed ? region.id : null)}
              onPointerEnter={() => onHover(region.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(region.id)}
              onBlur={() => onHover(null)}
              className={cn(
                'group/row -mx-2 h-auto w-[calc(100%+1rem)] justify-start gap-3 rounded-lg px-2 py-2.5 text-left font-normal whitespace-normal transition-colors duration-150 ease-(--ease-out)',
                'hover:bg-bg-subtle aria-pressed:bg-brand-blue-50 aria-pressed:hover:bg-brand-blue-50',
                hoveredId === region.id && !selected && 'bg-bg-subtle'
              )}
            >
              <span
                className={cn(
                  'flex size-[26px] shrink-0 items-center justify-center rounded-full text-xs leading-4 font-semibold transition-colors duration-150',
                  lead || selected
                    ? 'bg-brand-blue-600 text-primary-foreground'
                    : 'bg-bg-subtle border-border-default text-text-secondary border'
                )}
              >
                {rank}
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-1'>
                <span className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                  <span className='text-text-primary text-sm leading-5 font-semibold'>
                    {region.name}
                  </span>
                  <RecBadge value={region.recommendation} />
                </span>
                <span className='text-text-secondary text-xs leading-4'>
                  {provinceName(data, region.province)} · {region.note}
                </span>
              </span>
              <span className='flex w-16 shrink-0 flex-col items-end gap-1.5'>
                <span className='flex items-end gap-0.5 whitespace-nowrap'>
                  <span className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em] tabular-nums'>
                    {region.score}
                  </span>
                  <span className='text-text-muted text-xs leading-4'>/100</span>
                </span>
                <Meter
                  value={inView ? region.score : 0}
                  label={`Skor ${region.name}`}
                  className='bg-bg-ground w-16'
                  fillClassName={lead || selected ? 'bg-brand-blue-600' : 'bg-text-muted'}
                />
              </span>
              <Icons.chevronRight
                className={cn(
                  'text-text-muted size-[18px] shrink-0 transition-transform duration-200 ease-(--ease-out) group-hover/row:translate-x-0.5',
                  selected && 'text-brand-blue-600 translate-x-0.5'
                )}
              />
            </Toggle>
          </li>
        );
      })}
    </ol>
  );
}

/** Photo accent under the list: EV growth from the current period. */
export function EvGrowthCard() {
  const { summary } = useRingkasanPeriod();
  return (
    <div className='bg-brand-blue-100/70 relative flex h-[84px] shrink-0 flex-col justify-center gap-0.5 overflow-hidden rounded-[14px] px-4 py-2.5'>
      <Image
        src='/spklu/mobil-listrik.webp'
        alt=''
        width={768}
        height={512}
        sizes='225px'
        className='pointer-events-none absolute -top-[35px] -right-px h-[150px] w-[225px] object-cover'
      />
      <div className='relative w-[190px] max-w-[55%]'>
        <p className='text-text-primary text-sm leading-5 font-semibold'>
          {formatNumber(summary.evCars)} mobil listrik di Jawa
        </p>
        <p className='text-text-secondary text-xs leading-4'>
          {summary.evGrowthPct === null
            ? 'Perkiraan.'
            : `Perkiraan, naik ${formatNumber(summary.evGrowthPct)}% setahun. SPKLU harus menyusul.`}
        </p>
      </div>
    </div>
  );
}
