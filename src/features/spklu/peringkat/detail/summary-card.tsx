'use client';

import { cn } from '@/lib/utils';
import { useReducedMotion } from 'motion/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatedNumber } from '../../components/animated-number';
import { Overline } from '../../components/panel';
import { formatNumber, formatRupiahBillion } from '../../lib/format';
import { useSpark } from '../../store';
import type { Recommendation, ScoredCandidate } from '../../types';
import { REC_TEXT } from '../lib';
import { moderateRevenueMillion, planFacts, scenarios, verdict } from './model';

const RING_STROKE: Record<Recommendation, string> = {
  invest: 'var(--rec-invest)',
  partnership: 'var(--rec-partner)',
  optimize: 'var(--rec-optimize)',
  explore: 'var(--rec-explore)'
};
const RING_TRACK: Record<Recommendation, string> = {
  invest: 'var(--rec-invest-bg)',
  partnership: 'var(--rec-partner-bg)',
  optimize: 'var(--rec-optimize-bg)',
  explore: 'var(--rec-explore-bg)'
};

const R = 50;
const CIRC = 2 * Math.PI * R;

function ScoreRing({ score, rec }: { score: number; rec: Recommendation }) {
  const reduce = useReducedMotion();
  // Sweep in from empty on first paint, then follow weight changes
  const [shown, setShown] = useState(reduce ? score : 0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(id);
  }, [score]);
  return (
    <div className='relative size-28 shrink-0'>
      <svg viewBox='0 0 112 112' className='size-full -rotate-90' aria-hidden>
        <circle
          cx='56'
          cy='56'
          r={R}
          fill='none'
          strokeWidth='12'
          style={{ stroke: RING_TRACK[rec] }}
        />
        <circle
          cx='56'
          cy='56'
          r={R}
          fill='none'
          strokeWidth='12'
          strokeLinecap='round'
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - shown / 100)}
          className='transition-[stroke-dashoffset,stroke] duration-700 ease-(--ease-out) motion-reduce:transition-none'
          style={{ stroke: RING_STROKE[rec] }}
        />
      </svg>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <AnimatedNumber
          value={score}
          className={cn(
            'text-[44px] leading-[48px] font-extrabold tracking-[-0.03em]',
            REC_TEXT[rec]
          )}
        />
        <span className='text-text-muted text-xs leading-4'>dari 100</span>
      </div>
    </div>
  );
}

export function SummaryCard({ candidate }: { candidate: ScoredCandidate }) {
  const { data } = useSpark();
  const plan = planFacts(candidate);
  const moderate = scenarios(candidate, data.tariffRp).find((s) => s.key === 'moderat')!;
  const { title, reasons } = verdict(candidate);
  const machines = [
    plan.dc ? `${plan.dc} cepat (DC)` : null,
    plan.ac ? `${plan.ac} biasa (AC)` : null
  ]
    .filter(Boolean)
    .join(' + ');
  const vehicles = [
    plan.cars ? `${plan.cars} mobil` : null,
    plan.motorSockets ? `${plan.motorSockets} motor` : null
  ]
    .filter(Boolean)
    .join(' + ');

  const figures = [
    { label: 'Perkiraan pemakaian', value: `${formatNumber(moderate.kwhPerDay)} kWh/hari` },
    {
      label: 'Pendapatan kotor',
      value: `± Rp ${formatNumber(moderateRevenueMillion(candidate))} jt/bulan`
    },
    { label: 'Investasi awal', value: formatRupiahBillion(candidate.capexBillion) },
    { label: 'Balik modal (moderat)', value: `${formatNumber(candidate.paybackYears, 1)} tahun` }
  ];

  return (
    <section
      aria-label='Kesimpulan'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <div className='bg-brand-blue-100/70 relative flex h-[88px] items-center overflow-hidden rounded-xl pl-3.5'>
        <div className='relative z-10 max-w-[60%]'>
          <p className='text-text-primary text-sm leading-5 font-semibold'>
            {candidate.existing ? 'Rencana penambahan' : 'Rencana SPKLU'}
          </p>
          <p className='text-text-secondary mt-0.5 text-xs leading-4'>
            {machines}
            <br />
            {vehicles} · ±{formatNumber(plan.landM2)} m²
          </p>
        </div>
        <Image
          src='/spklu/mesin-spklu.webp'
          alt=''
          width={168}
          height={168}
          className='absolute top-0.5 right-3 size-[84px] object-contain'
        />
      </div>

      <Overline>Kesimpulan</Overline>
      <div className='flex items-center gap-4'>
        <ScoreRing score={candidate.score} rec={candidate.recommendation} />
        <div className='flex min-w-0 flex-col gap-1.5'>
          <p className='text-text-primary text-sm leading-5 font-semibold'>{title}</p>
          <p className='text-text-secondary text-xs leading-4'>{reasons}</p>
        </div>
      </div>

      <dl className='bg-bg-ground rounded-xl px-3.5 py-1 text-sm leading-5'>
        {figures.map((f, i) => (
          <div
            key={f.label}
            className={cn(
              'flex items-center justify-between gap-3 py-2.5',
              i < figures.length - 1 && 'border-border-default border-b'
            )}
          >
            <dt className='text-text-secondary'>{f.label}</dt>
            <dd className='text-text-primary font-semibold whitespace-nowrap'>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
