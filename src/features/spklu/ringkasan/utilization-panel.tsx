'use client';

import { useInView } from 'motion/react';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Panel } from '../components/panel';
import { formatNumber } from '../lib/format';
import { UTILIZATION_BANDS, type UtilizationBandId } from './data';
import { GhostLink } from './ghost-link';

const total = UTILIZATION_BANDS.reduce((sum, band) => sum + band.count, 0);
const busy = UTILIZATION_BANDS[0].count;
const idle = UTILIZATION_BANDS[2].count;

/** Segmented bar of every SPKLU unit on Java by utilisation; hovering a legend row isolates its segment. */
export function UtilizationPanel() {
  const barRef = useRef<HTMLDivElement>(null);
  const inView = useInView(barRef, { once: true, amount: 0.6 });
  const [active, setActive] = useState<UtilizationBandId | null>(null);

  return (
    <Panel
      title='Keterpakaian SPKLU belum merata'
      description='Persentase waktu mesin dipakai mengisi daya'
      className='flex flex-col'
    >
      <div>
        <p className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
          1 dari {Math.round(total / idle)} SPKLU jarang dipakai
        </p>
        <p className='text-text-secondary mt-0.5 text-sm leading-5'>
          sementara {busy} SPKLU lain sering membuat pengguna antre.
        </p>
      </div>

      <div
        ref={barRef}
        className='mt-4 flex h-[18px] gap-[3px]'
        role='img'
        aria-label={UTILIZATION_BANDS.map((b) => `${b.label} ${b.count} unit`).join(', ')}
      >
        {UTILIZATION_BANDS.map((band, i) => (
          <div
            key={band.id}
            onPointerEnter={() => setActive(band.id)}
            onPointerLeave={() => setActive(null)}
            className={cn(
              'min-w-px origin-left rounded-[4px] motion-reduce:transition-none',
              band.fill
            )}
            style={{
              flex: `${band.count} 0 0`,
              transform: `scaleX(${inView ? 1 : 0})`,
              opacity: active && active !== band.id ? 0.3 : 1,
              transition: `transform 600ms var(--ease-out) ${i * 70}ms, opacity 150ms var(--ease-out)`
            }}
          />
        ))}
      </div>

      <ul className='mt-4 flex flex-col gap-2.5'>
        {UTILIZATION_BANDS.map((band) => (
          <li
            key={band.id}
            onPointerEnter={() => setActive(band.id)}
            onPointerLeave={() => setActive(null)}
            className={cn(
              'flex items-center gap-2 transition-opacity duration-150',
              active && active !== band.id && 'opacity-50'
            )}
          >
            <span aria-hidden className={cn('size-2.5 shrink-0 rounded-[3px]', band.fill)} />
            <span className='text-text-primary text-sm leading-5 font-semibold whitespace-nowrap'>
              {band.label}
            </span>
            <span className='text-text-muted min-w-0 flex-1 truncate text-xs leading-4'>
              {band.hint}
            </span>
            <span className='text-text-primary text-sm leading-5 font-semibold whitespace-nowrap tabular-nums'>
              {formatNumber(band.count)} unit
            </span>
          </li>
        ))}
      </ul>

      <div className='mt-auto pt-4'>
        <GhostLink href='/dashboard/peringkat?rek=optimize'>
          Lihat SPKLU yang perlu dibenahi
        </GhostLink>
      </div>
    </Panel>
  );
}
