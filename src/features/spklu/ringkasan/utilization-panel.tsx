'use client';

import { useInView } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Panel } from '../components/panel';
import { formatNumber } from '../lib/format';
import { useSpark } from '../store';
import type { Utilization } from '../types';
import { utilizationBands } from './data';
import { GhostLink } from './ghost-link';

/** Segmented bar of every mapped SPKLU location on Java by utilisation; hovering a legend row isolates its segment. */
export function UtilizationPanel() {
  const { data } = useSpark();
  const bands = useMemo(() => utilizationBands(data.stations), [data.stations]);
  const [busy, , idle] = bands.map((b) => b.count);
  const barRef = useRef<HTMLDivElement>(null);
  const inView = useInView(barRef, { once: true, amount: 0.6 });
  const [active, setActive] = useState<Utilization | null>(null);

  return (
    <Panel
      title='Keterpakaian SPKLU belum merata'
      description={`Perkiraan waktu mesin dipakai di ${formatNumber(data.stations.length)} lokasi terpetakan`}
      className='flex flex-col'
    >
      <div>
        <p className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
          {idle > 0
            ? `1 dari ${Math.round(data.stations.length / idle)} SPKLU jarang dipakai`
            : 'Tidak ada SPKLU yang jarang dipakai'}
        </p>
        <p className='text-text-secondary mt-0.5 text-sm leading-5'>
          {busy > 0
            ? `sementara ${busy} SPKLU lain sering membuat pengguna antre.`
            : 'dan belum ada yang sering membuat pengguna antre.'}
        </p>
      </div>

      <div
        ref={barRef}
        className='mt-4 flex h-[18px] gap-[3px]'
        role='img'
        aria-label={bands.map((b) => `${b.label} ${b.count} lokasi`).join(', ')}
      >
        {bands.map((band, i) => (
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
        {bands.map((band) => (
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
              {formatNumber(band.count)} lokasi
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
