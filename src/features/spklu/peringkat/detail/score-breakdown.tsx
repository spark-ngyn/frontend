'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { AnimatedNumber } from '../../components/animated-number';
import { formatNumber } from '../../lib/format';
import { useSpark } from '../../store';
import type { ScoredCandidate, Weights } from '../../types';
import { type IndicatorRow, indicatorRows, strengths } from './model';

const TONE = {
  market: {
    head: 'bg-brand-blue-50 text-brand-blue-700',
    dot: 'bg-brand-blue-600'
  },
  invest: {
    head: 'bg-brand-teal-100 text-brand-teal-600',
    dot: 'bg-brand-teal-600'
  }
} as const;

const fmtValue = (v: number) => formatNumber(v, Number.isInteger(v) ? 0 : 1);

function Steps({ value, tone }: { value: number; tone: keyof typeof TONE }) {
  const filled = Math.round(value);
  return (
    <span aria-hidden className='flex shrink-0 items-center gap-[3px]'>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            'h-2 w-2.5 rounded-[2px] transition-colors duration-300 ease-(--ease-out)',
            i <= filled ? TONE[tone].dot : 'bg-bg-ground'
          )}
        />
      ))}
    </span>
  );
}

function Indicator({ row }: { row: IndicatorRow }) {
  return (
    <li className='flex flex-col gap-1'>
      <div className='flex items-center gap-2'>
        <span className='text-text-primary min-w-0 text-[13px] leading-[18px] font-medium'>
          {row.label}
        </span>
        <span className='bg-bg-ground text-text-muted shrink-0 rounded px-1.5 py-px text-xs leading-4 tabular-nums'>
          bobot {row.weightPct}%
        </span>
        <span className='flex-1' />
        <Steps value={row.value} tone={row.group} />
        <span className='text-text-primary w-8 shrink-0 text-right text-xs leading-4 font-semibold tabular-nums'>
          {fmtValue(row.value)}/5
        </span>
      </div>
      <p className='text-text-secondary text-xs leading-4'>{row.evidence}</p>
    </li>
  );
}

function Group({
  title,
  score,
  rows,
  tone
}: {
  title: string;
  score: number;
  rows: IndicatorRow[];
  tone: keyof typeof TONE;
}) {
  return (
    <div className='flex min-w-0 flex-1 flex-col gap-3'>
      <div className={cn('flex items-center gap-2.5 rounded-[10px] px-3 py-2.5', TONE[tone].head)}>
        <h3 className='flex-1 text-sm leading-5 font-semibold'>{title}</h3>
        <p className='flex items-end gap-0.5'>
          <AnimatedNumber
            value={score}
            className='text-xl leading-[26px] font-bold tracking-[-0.01em]'
          />
          <span className='text-text-muted text-xs leading-4'>/100</span>
        </p>
      </div>
      <ul className='flex flex-col gap-3'>
        {rows.map((r) => (
          <Indicator key={r.key} row={r} />
        ))}
      </ul>
    </div>
  );
}

export function ScoreBreakdown({
  candidate,
  weights
}: {
  candidate: ScoredCandidate;
  weights: Weights;
}) {
  const { data } = useSpark();
  const { market, invest } = indicatorRows(data, candidate, weights);
  const { strongest, weakest } = strengths(data, candidate, weights);
  return (
    <section
      aria-labelledby='asal-skor-title'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <header>
        <h2
          id='asal-skor-title'
          className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
        >
          Asal skor <AnimatedNumber value={candidate.score} />
        </h2>
        <p className='text-text-muted mt-0.5 text-xs leading-4'>
          Nilai 1–5 × bobot · skor = rata-rata 2 kelompok
        </p>
      </header>
      <div className='flex flex-col gap-5 md:flex-row'>
        <Group title='Daya tarik pasar' score={candidate.marketScore} rows={market} tone='market' />
        <Group
          title='Kesiapan investasi'
          score={candidate.investScore}
          rows={invest}
          tone='invest'
        />
      </div>
      <div className='flex-1' />
      <div className='bg-bg-ground flex flex-col gap-3 rounded-xl px-3.5 py-3 sm:flex-row'>
        <Insight
          icon={<Icons.check className='size-4' />}
          label='Paling kuat'
          title={`${strongest.label} ${fmtValue(strongest.value)}/5`}
          note={strongest.note}
        />
        <span aria-hidden className='bg-border-default hidden h-10 w-px shrink-0 sm:block' />
        <Insight
          icon={<Icons.trendingUp className='size-4' />}
          label='Bisa dinaikkan'
          title={`${weakest.label} ${fmtValue(weakest.value)}/5`}
          note={weakest.note}
        />
      </div>
    </section>
  );
}

function Insight({
  icon,
  label,
  title,
  note
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  note: string;
}) {
  return (
    <div className='flex min-w-0 flex-1 items-start gap-2.5'>
      <span className='bg-card text-text-secondary shrink-0 rounded-lg p-1.5'>{icon}</span>
      <div className='min-w-0'>
        <p className='text-text-secondary text-xs leading-4'>{label}</p>
        <p className='text-text-primary mt-0.5 text-sm leading-5 font-semibold'>{title}</p>
        <p className='text-text-muted mt-0.5 text-xs leading-4'>{note}</p>
      </div>
    </div>
  );
}
