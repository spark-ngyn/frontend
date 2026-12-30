'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { AnimatedNumber } from '../components/animated-number';
import { GridBadge, RecBadge } from '../components/badges';
import { Meter } from '../components/meter';
import { Overline } from '../components/panel';
import { getCandidate } from '../lib/dataset';
import { formatNumber } from '../lib/format';
import { feederStatus } from '../lib/grid';
import { useSpark } from '../store';
import type { GridStatus, Recommendation } from '../types';
import {
  CASE_LABEL,
  DC_KW,
  AC_KW,
  FEEDER_VERDICT,
  PAYBACK_CASES,
  VERDICT,
  paybackDate,
  type PaybackCase
} from './model';
import { useSimulasi } from './simulasi-context';

const REC_STROKE: Record<Recommendation, string> = {
  invest: 'var(--rec-invest)',
  partnership: 'var(--rec-partner)',
  optimize: 'var(--rec-optimize)',
  explore: 'var(--rec-explore)'
};

const STATUS_FILL: Record<GridStatus, string> = {
  ok: 'bg-status-ok',
  warn: 'bg-status-warn',
  critical: 'bg-status-critical'
};

const STATUS_TEXT: Record<GridStatus, string> = {
  ok: 'text-status-ok-text',
  warn: 'text-status-warn-text',
  critical: 'text-status-critical-text'
};

export function ResultPanel({ className }: { className?: string }) {
  const { scenario } = useSimulasi();
  if (!scenario.placed) {
    return (
      <section
        aria-label='Hasil simulasi'
        className={cn(
          'bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5',
          className
        )}
      >
        <Overline>Hasil simulasi</Overline>
        <div className='border-border-strong flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center'>
          <Icons.pinPlus className='text-text-muted size-6' />
          <p className='text-text-primary text-sm leading-5 font-semibold'>Belum ada hasil</p>
          <p className='text-text-secondary text-[13px] leading-[18px]'>
            Taruh SPKLU di peta untuk melihat skor, beban jaringan, dan perkiraan balik modal.
          </p>
        </div>
      </section>
    );
  }
  return (
    <section
      aria-label='Hasil simulasi'
      className={cn(
        'bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5',
        className
      )}
    >
      <Overline>Hasil simulasi</Overline>
      <ScoreBlock />
      <Divider />
      <FeederBlock />
      <Divider />
      <PaybackBlock />
      <Divider />
      <ReachBlock />
      <Divider />
      <PlanBlock />
      <Actions />
    </section>
  );
}

function Divider() {
  return <div className='bg-border-default h-px shrink-0' />;
}

function SectionTitle({
  icon: Icon,
  children
}: {
  icon: typeof Icons.zap;
  children: React.ReactNode;
}) {
  return (
    <h3 className='text-text-secondary flex items-center gap-2 text-xs leading-4 font-semibold'>
      <Icon className='size-4' />
      {children}
    </h3>
  );
}

// ---------- score ----------

const RING_R = 42;
const RING_C = 2 * Math.PI * RING_R;

function ScoreBlock() {
  const { result, baselineScore } = useSimulasi();
  const delta = result.score - baselineScore;
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center gap-4'>
        <div className='relative size-24 shrink-0'>
          <svg viewBox='0 0 96 96' className='size-24 -rotate-90' aria-hidden>
            <circle
              cx={48}
              cy={48}
              r={RING_R}
              fill='none'
              stroke='var(--bg-ground)'
              strokeWidth={8}
            />
            <circle
              cx={48}
              cy={48}
              r={RING_R}
              fill='none'
              stroke={REC_STROKE[result.recommendation]}
              strokeWidth={8}
              strokeLinecap='round'
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C * (1 - result.score / 100)}
              className='transition-[stroke-dashoffset,stroke] duration-500 ease-(--ease-out) motion-reduce:transition-none'
            />
          </svg>
          <div className='absolute inset-0 flex flex-col items-center justify-center'>
            <AnimatedNumber
              value={result.score}
              className='text-text-primary text-[30px] leading-9 font-bold tracking-[-0.02em]'
            />
            <span className='text-text-muted text-xs leading-4'>dari 100</span>
          </div>
        </div>
        <div className='flex min-w-0 flex-1 flex-col items-start gap-1.5'>
          <RecBadge value={result.recommendation} />
          <p
            aria-live='polite'
            className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.01em]'
          >
            {VERDICT[result.recommendation]}
          </p>
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs leading-4 transition-colors duration-200',
              delta > 0 && 'bg-status-ok-bg text-status-ok-text',
              delta < 0 && 'bg-status-critical-bg text-status-critical-text',
              delta === 0 && 'bg-bg-subtle text-text-secondary'
            )}
          >
            {delta > 0 && <Icons.trendingUp className='size-3' />}
            {delta < 0 && <Icons.trendingDown className='size-3' />}
            {delta === 0
              ? 'Sama dengan skenario awal'
              : `${delta > 0 ? '+' : '−'}${Math.abs(delta)} dari skenario awal`}
          </span>
        </div>
      </div>
      <div className='grid grid-cols-2 gap-3'>
        <SubScore label='Daya tarik pasar' value={result.marketScore} />
        <SubScore label='Kesiapan investasi' value={result.investScore} />
      </div>
    </div>
  );
}

function SubScore({ label, value }: { label: string; value: number }) {
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-start gap-2 text-xs leading-4'>
        <span className='text-text-secondary flex-1'>{label}</span>
        <AnimatedNumber value={value} className='text-text-primary font-semibold' />
      </div>
      <Meter
        value={value}
        label={label}
        className='bg-bg-ground rounded-[3px]'
        fillClassName='bg-brand-blue-600 rounded-none'
      />
    </div>
  );
}

// ---------- feeder ----------

function FeederBlock() {
  const { result } = useSimulasi();
  const f = result.feeder;
  const nowStatus = feederStatus(f.loadNow);
  return (
    <div className='flex flex-col gap-4'>
      <SectionTitle icon={Icons.zap}>Beban penyulang terdekat</SectionTitle>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <div className='min-w-0 flex-1'>
            <p className='text-text-primary text-sm leading-5 font-semibold'>Penyulang {f.name}</p>
            <p className='text-text-muted text-xs leading-4'>
              {f.substation} · sisa <AnimatedNumber value={f.headroomAfterMw} digits={1} /> MW
            </p>
          </div>
          <GridBadge value={f.status} label={FEEDER_VERDICT[f.status]} />
        </div>
        <div
          role='meter'
          aria-label={`Beban penyulang ${f.name} setelah SPKLU baru`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(f.loadAfter)}
          className='bg-bg-ground relative h-3.5 overflow-hidden rounded-[7px]'
        >
          <div
            className={cn(
              'absolute inset-0 origin-left transition-transform duration-300 ease-(--ease-out) motion-reduce:transition-none',
              STATUS_FILL[nowStatus]
            )}
            style={{ transform: `scaleX(${Math.min(100, f.loadNow) / 100})` }}
          />
          <div
            className='bg-brand-teal-500 absolute inset-0 origin-left transition-transform duration-300 ease-(--ease-out) motion-reduce:transition-none'
            style={{
              transform: `translateX(${f.loadNow}%) scaleX(${Math.max(0, Math.min(100 - f.loadNow, f.loadAdded)) / 100})`
            }}
          />
          <div
            aria-hidden
            title='Batas aman 80%'
            className='bg-text-primary/55 absolute inset-y-0 left-[80%] w-0.5'
          />
        </div>
        <div className='text-text-secondary flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4'>
          <span className='flex items-center gap-[5px]'>
            <span aria-hidden className={cn('size-2 rounded-[2px]', STATUS_FILL[nowStatus])} />
            Sekarang {formatNumber(f.loadNow)}%
          </span>
          <span className='flex items-center gap-[5px]'>
            <span aria-hidden className='bg-brand-teal-500 size-2 rounded-[2px]' />
            SPKLU baru +<AnimatedNumber value={f.loadAdded} />%
          </span>
          <span className={cn('ml-auto font-semibold', STATUS_TEXT[f.status])}>
            → <AnimatedNumber value={f.loadAfter} />%
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------- payback ----------

function formatYearsShort(v: number) {
  return v >= 20 ? '>20' : formatNumber(v, 1);
}

function PaybackBlock() {
  const { result, paybackCase, setPaybackCase } = useSimulasi();
  const pick = result.payback[paybackCase];
  const { data } = useSpark();
  const date = paybackDate(pick.years, data.asOf);
  const net = pick.netMonthlyMillion;

  return (
    <div className='flex flex-col gap-4'>
      <SectionTitle icon={Icons.wallet}>Perkiraan balik modal</SectionTitle>
      <RadioGroup
        aria-label='Skenario penjualan'
        value={paybackCase}
        onValueChange={(v) => setPaybackCase(v as PaybackCase)}
        className='gap-2'
      >
        {PAYBACK_CASES.map((k) => (
          <PaybackCard
            key={k}
            value={k}
            years={result.payback[k].years}
            kwh={result.payback[k].kwhPerDay}
            selected={paybackCase === k}
          />
        ))}
      </RadioGroup>
      <p className='text-text-secondary text-xs leading-4'>
        Skenario {CASE_LABEL[paybackCase].toLowerCase()}:{' '}
        {net > 0 ? (
          <>
            untung bersih ±Rp {formatNumber(Math.round(net))} jt/bulan,{' '}
            {date ? `modal kembali ${date}.` : 'modal belum kembali dalam 20 tahun.'}
          </>
        ) : (
          <>rugi ±Rp {formatNumber(Math.round(-net))} jt/bulan, modal tidak kembali.</>
        )}
      </p>
    </div>
  );
}

function PaybackCard({
  value,
  years,
  kwh,
  selected
}: {
  value: PaybackCase;
  years: number;
  kwh: number;
  selected: boolean;
}) {
  const finite = Number.isFinite(years);
  return (
    <label
      htmlFor={`payback-${value}`}
      className='border-border-default bg-card has-data-checked:border-primary has-data-checked:bg-primary/5 flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors duration-150 hover:bg-muted/50'
    >
      <RadioGroupItem id={`payback-${value}`} value={value} />
      <span className='min-w-0 flex-1 text-xs leading-4'>
        <span
          className={cn(
            'block font-semibold transition-colors duration-150',
            selected ? 'text-primary' : 'text-text-primary'
          )}
        >
          {CASE_LABEL[value]}
        </span>
        <span className='text-text-muted block tabular-nums'>
          <AnimatedNumber value={Math.round(kwh / 100) * 100} /> kWh/hari
        </span>
      </span>
      <span className='flex items-baseline gap-[3px]'>
        <span className='text-text-primary text-lg leading-6 font-bold tracking-[-0.01em] tabular-nums'>
          {finite ? <AnimatedNumber value={Math.min(years, 20)} format={formatYearsShort} /> : '—'}
        </span>
        <span className='text-text-muted text-xs leading-4'>thn</span>
      </span>
    </label>
  );
}

// ---------- reach ----------

function ReachBlock() {
  const { result } = useSimulasi();
  const { overlap } = result;
  return (
    <div className='flex flex-col gap-4'>
      <SectionTitle icon={Icons.car}>Jangkauan 10 menit berkendara</SectionTitle>
      <div className='grid grid-cols-2 gap-2'>
        <div className='flex flex-col gap-0.5'>
          <AnimatedNumber
            value={result.evReach}
            className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'
          />
          <span className='text-text-secondary text-xs leading-4'>
            kendaraan listrik terjangkau
          </span>
        </div>
        <div className='flex flex-col gap-0.5'>
          <span className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
            <AnimatedNumber value={overlap.pct} />%
          </span>
          <span className='text-text-secondary text-xs leading-4'>
            {overlap.station && overlap.pct >= 1
              ? `tumpang tindih dengan SPKLU ${overlap.station.name}`
              : 'tidak tumpang tindih dengan SPKLU lain'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ---------- plan ----------

function PlanBlock() {
  const { scenario, result } = useSimulasi();
  const reduce = useReducedMotion();
  const chips = [
    ...Array.from({ length: scenario.dc }, (_, i) => ({ id: `dc-${i}`, kind: 'DC' as const })),
    ...Array.from({ length: scenario.ac }, (_, i) => ({ id: `ac-${i}`, kind: 'AC' as const }))
  ];
  const parts = [
    scenario.dc ? `${scenario.dc}× DC ${DC_KW} kW` : null,
    scenario.ac ? `${scenario.ac}× AC ${AC_KW} kW` : null
  ].filter(Boolean);
  const { land } = result;
  return (
    <div className='flex flex-col gap-4'>
      <SectionTitle icon={Icons.plug}>Saran mesin & lahan</SectionTitle>
      <div className='bg-bg-subtle flex flex-col gap-2.5 rounded-xl p-3'>
        <div className='flex flex-wrap gap-1.5' aria-hidden>
          <AnimatePresence initial={false} mode='popLayout'>
            {chips.map((c) => (
              <motion.span
                key={c.id}
                layout={!reduce}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className={cn(
                  'min-w-9 flex-1 basis-9 rounded-md py-2 text-center text-xs leading-4 font-semibold text-white',
                  c.kind === 'DC' ? 'bg-brand-blue-600' : 'bg-brand-teal-500'
                )}
              >
                {c.kind}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <p className='text-text-primary text-sm leading-5 font-semibold'>
          {parts.join(' + ') || 'Belum ada mesin'}
        </p>
        <p className='text-text-secondary text-xs leading-4'>
          Lahan ±{formatNumber(land.m2)} m² · {land.bays} petak mobil
          {land.motorPads ? ` + ${land.motorPads} pad motor` : ''}
        </p>
      </div>
    </div>
  );
}

// ---------- actions ----------

function Actions() {
  const router = useRouter();
  const { result, pinned, togglePin } = useSimulasi();
  const { data } = useSpark();
  const candidate = getCandidate(data, result.nearestCandidateId);
  const diff = pinned ? result.score - pinned.score : 0;
  return (
    <div className='mt-auto flex flex-col gap-2 pt-1'>
      <AnimatePresence initial={false}>
        {pinned && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className='border-border-default mb-1 flex items-center gap-3 rounded-xl border border-dashed p-3 text-xs leading-4'
          >
            <div className='min-w-0 flex-1'>
              <p className='text-text-muted'>Titik A (disematkan)</p>
              <p className='text-text-primary truncate font-semibold'>
                {pinned.result.place.label}
              </p>
            </div>
            <div className='text-right'>
              <p className='text-text-primary text-sm leading-5 font-bold tabular-nums'>
                {pinned.score} → <AnimatedNumber value={result.score} />
              </p>
              <p
                className={cn(
                  diff > 0 && 'text-status-ok-text',
                  diff < 0 && 'text-status-critical-text',
                  diff === 0 && 'text-text-muted'
                )}
              >
                {diff === 0 ? 'sama' : `${diff > 0 ? '+' : '−'}${Math.abs(diff)} di titik ini`}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Button
        type='button'
        className='h-9 w-full rounded-lg text-sm font-semibold'
        title={candidate ? `Kandidat terdekat: ${candidate.name}` : undefined}
        onClick={() => router.push(`/dashboard/peringkat/${result.nearestCandidateId}`)}
      >
        Lihat detail lengkap
        <Icons.arrowRight data-icon='inline-end' />
      </Button>
      <Button
        type='button'
        variant='outline'
        onClick={togglePin}
        className='border-border-strong bg-card text-text-primary h-9 w-full rounded-lg text-sm font-semibold'
      >
        {pinned ? 'Hapus pembanding' : 'Bandingkan dengan titik lain'}
        {pinned ? (
          <Icons.close data-icon='inline-end' />
        ) : (
          <Icons.arrowRight data-icon='inline-end' />
        )}
      </Button>
    </div>
  );
}
