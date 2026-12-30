'use client';

import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Panel } from '../components/panel';
import { formatNumber } from '../lib/format';
import { SAFE_LOAD_PCT } from '../lib/grid';
import { useSpark } from '../store';
import type { Feeder } from '../types';
import { type DailyLoad, dailyLoad, hourLabel, hourRange, pctOf, suggestion } from './lib';

const PLOT_H = 158;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const mw = (v: number) => `${formatNumber(v, 1)} MW`;

interface DailyLoadChartProps {
  feeder: Feeder;
  className?: string;
}

/** Beban harian · 24 hourly bars, the planned SPKLU stacked on top, red above the 80% line. */
export function DailyLoadChart({ feeder, className }: DailyLoadChartProps) {
  const { ranked } = useSpark();
  const data = useMemo(() => dailyLoad(feeder, ranked), [feeder, ranked]);

  return (
    <Panel
      title={`Beban harian · Penyulang ${feeder.name}`}
      description='Perkiraan beban rata-rata per jam. Pilih penyulang lain di daftar untuk mengganti grafik.'
      className={className}
    >
      {/* Crossfade: old and new feeder share one grid cell while they swap */}
      <div className='grid'>
        <AnimatePresence initial={false}>
          <motion.div
            key={feeder.id}
            className='col-start-1 row-start-1'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
          >
            <div className='flex flex-col gap-5 sm:flex-row'>
              <Bars feeder={feeder} data={data} />
              <Summary feeder={feeder} data={data} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Panel>
  );
}

function Bars({ feeder, data }: { feeder: Feeder; data: DailyLoad }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.max(data.peakAfter.total, data.safe) * 1.12;
  const ticks = Array.from({ length: Math.floor(top / 2) + 1 }, (_, i) => i * 2);
  const y = (v: number) => (v / top) * 100;
  const active = hover === null ? null : data.hours[hover];
  const shown = active ?? data.peak;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setHover(e.key === 'Home' ? 0 : 23);
      return;
    }
    if (!step) return;
    e.preventDefault();
    setHover(Math.min(23, Math.max(0, (hover ?? data.peak.hour) + step)));
  };

  return (
    <div className='min-w-0 flex-1'>
      <div className='flex gap-2'>
        {/* Y axis (MW) */}
        <div aria-hidden className='relative w-4 shrink-0' style={{ height: PLOT_H }}>
          {ticks.map((t) => (
            <span
              key={t}
              className='text-text-muted absolute right-0 translate-y-1/2 text-xs leading-4 tabular-nums'
              style={{ bottom: `${y(t)}%` }}
            >
              {t}
            </span>
          ))}
        </div>

        <div className='min-w-0 flex-1'>
          <div
            role='slider'
            tabIndex={0}
            aria-label={`Beban per jam penyulang ${feeder.name}, batas aman ${mw(data.safe)}. Panah kiri/kanan untuk membaca tiap jam.`}
            aria-valuemin={0}
            aria-valuemax={23}
            aria-valuenow={shown.hour}
            aria-valuetext={`Pukul ${hourLabel(shown.hour)}: beban ${mw(shown.load)}, jika SPKLU dibangun ${mw(shown.total)}${shown.total > data.safe ? ', melewati batas aman' : ''}`}
            onKeyDown={onKeyDown}
            onBlur={() => setHover(null)}
            onPointerLeave={() => setHover(null)}
            className='focus-visible:ring-ring/50 relative rounded-sm outline-none focus-visible:ring-3'
            style={{ height: PLOT_H }}
          >
            {ticks.map((t) => (
              <div
                key={t}
                aria-hidden
                className='bg-border-default absolute inset-x-0 h-px'
                style={{ bottom: `${y(t)}%` }}
              />
            ))}

            <div className='absolute inset-0 flex items-end gap-[3px] px-[3px] sm:gap-1.5'>
              {data.hours.map((p) => {
                const blue = Math.min(p.load, data.safe);
                const teal = Math.max(0, Math.min(p.total, data.safe) - p.load);
                const red = Math.max(0, p.total - data.safe);
                return (
                  <div
                    key={p.hour}
                    onPointerEnter={() => setHover(p.hour)}
                    className={cn(
                      'relative flex h-full flex-1 flex-col justify-end rounded-t-[3px] transition-colors duration-150',
                      hover === p.hour && 'bg-brand-blue-50'
                    )}
                  >
                    <div
                      className='bg-status-critical rounded-t-[2px]'
                      style={{ height: `${y(red)}%` }}
                    />
                    <div
                      className={cn('bg-brand-teal-500', red === 0 && 'rounded-t-[2px]')}
                      style={{ height: `${y(teal)}%` }}
                    />
                    <div className='bg-brand-blue-500' style={{ height: `${y(blue)}%` }} />
                  </div>
                );
              })}
            </div>

            {/* Batas aman 80% */}
            <div
              aria-hidden
              className='border-status-critical pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed'
              style={{ bottom: `${y(data.safe)}%` }}
            >
              <span className='bg-status-critical-bg text-status-critical-text absolute bottom-0.5 left-1 rounded px-1.5 py-0.5 text-xs leading-4 whitespace-nowrap'>
                Batas aman {SAFE_LOAD_PCT}% · {mw(data.safe)}
              </span>
            </div>

            <Tooltip point={active} data={data} feeder={feeder} />
          </div>

          {/* X axis */}
          <div aria-hidden className='relative mt-2 h-4'>
            {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
              <span
                key={h}
                className='text-text-muted absolute -translate-x-1/2 text-xs leading-4 tabular-nums'
                style={{ left: `${((h + 0.5) / 24) * 100}%` }}
              >
                {hourLabel(h)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className='mt-2 flex flex-wrap gap-x-3.5 gap-y-1 pl-6'>
        <LegendItem className='bg-brand-blue-500'>Beban sekarang</LegendItem>
        <LegendItem className='bg-brand-teal-500'>Tambahan SPKLU {feeder.name}</LegendItem>
        <LegendItem className='bg-status-critical'>Melewati batas</LegendItem>
      </div>
    </div>
  );
}

interface TooltipProps {
  point: DailyLoad['hours'][number] | null;
  data: DailyLoad;
  feeder: Feeder;
}

function Tooltip({ point, data, feeder }: TooltipProps) {
  // Keep the last point while fading out so the card doesn't empty mid-transition
  const [last, setLast] = useState(point);
  if (point && point !== last) setLast(point);
  const p = point ?? last;
  if (!p) return null;
  const over = p.total > data.safe;
  const left = ((p.hour + 0.5) / 24) * 100;
  return (
    <div
      aria-hidden
      className={cn(
        'bg-card border-border-default pointer-events-none absolute bottom-full z-10 mb-2 w-max min-w-40 rounded-lg border px-3 py-2 text-xs leading-4 shadow-md transition-[opacity,scale] duration-150 ease-(--ease-out)',
        point ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      )}
      style={{
        left: `${left}%`,
        translate: left > 70 ? '-100% 0' : left < 30 ? '0 0' : '-50% 0',
        transformOrigin: 'bottom center'
      }}
    >
      <p className='text-text-primary mb-1 font-semibold'>Pukul {hourLabel(p.hour)}</p>
      <Row label='Beban sekarang' value={`${mw(p.load)} · ${pctOf(p.load, feeder)}%`} />
      <Row label='Tambahan SPKLU' value={`+${formatNumber(p.added, 2)} MW`} />
      <Row
        label='Jika dibangun'
        value={`${mw(p.total)} · ${pctOf(p.total, feeder)}%`}
        className={over ? 'text-status-critical-text' : undefined}
      />
    </div>
  );
}

function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <p className='flex justify-between gap-4'>
      <span className='text-text-secondary'>{label}</span>
      <span className={cn('text-text-primary font-semibold tabular-nums', className)}>{value}</span>
    </p>
  );
}

function LegendItem({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className='text-text-secondary flex items-center gap-1.5 text-xs leading-4 whitespace-nowrap'>
      <span aria-hidden className={cn('size-2.5 rounded-[2px]', className)} />
      {children}
    </span>
  );
}

function Summary({ feeder, data }: { feeder: Feeder; data: DailyLoad }) {
  const { data: spark } = useSpark();
  const nowOver = data.peak.load > data.safe;
  const afterOver = data.overHours.length > 0;
  const contiguous = data.overHours.every((h, i) => i === 0 || h === data.overHours[i - 1] + 1);
  const afterNote = afterOver
    ? `lewat batas ${data.overHours.length} jam${contiguous ? ` (${hourRange(data.overHours)})` : ''}`
    : `masih di bawah batas · sisa ${mw(data.safe - data.peakAfter.total)}`;

  return (
    <div className='flex shrink-0 flex-col gap-3 sm:w-[220px]'>
      <Stat
        label='Puncak sekarang'
        value={`${mw(data.peak.load)} · ${pctOf(data.peak.load, feeder)}%`}
        note={`pukul ${hourLabel(data.peak.hour)}`}
        danger={nowOver}
      />
      <Stat
        label={`Jika SPKLU ${feeder.name} dibangun`}
        value={`${mw(data.peakAfter.total)} · ${pctOf(data.peakAfter.total, feeder)}%`}
        note={afterNote}
        danger={afterOver}
        title={
          data.stationName
            ? `Kandidat teratas di penyulang ini: ${data.stationName} (±${formatNumber(data.stationMw, 2)} MW saat puncak)`
            : undefined
        }
      />
      <div className='bg-brand-blue-50 flex gap-2 rounded-[10px] p-2.5'>
        <Icons.sparkles className='text-brand-blue-600 mt-px size-4 shrink-0' />
        <p className='text-brand-blue-700 text-xs leading-4'>
          {suggestion(spark.feeders, feeder, data, feeder.name)}
        </p>
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  note: string;
  danger?: boolean;
  title?: string;
}

function Stat({ label, value, note, danger, title }: StatProps) {
  return (
    <div className='flex flex-col gap-0.5' title={title}>
      <p className='text-text-secondary text-xs leading-4'>{label}</p>
      <p
        className={cn(
          'text-xl leading-[26px] font-bold tracking-[-0.01em] tabular-nums',
          danger ? 'text-status-critical-text' : 'text-text-primary'
        )}
      >
        {value}
      </p>
      <p className='text-text-muted text-xs leading-4'>{note}</p>
    </div>
  );
}
