'use client';

import { useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Icons } from '@/components/icons';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { Panel } from '../components/panel';
import { formatNumber } from '../lib/format';
import type { MonthEnergy } from './data';
import { useRingkasanPeriod } from './period-context';

const PLOT_H = 150; // px between the 0 and top gridlines
/** Top gridline, thousand kWh: the next even million above the highest bar. */
const chartMax = (months: MonthEnergy[]) =>
  Math.max(1, Math.ceil(Math.max(...months.flatMap((m) => [m.current, m.previous])) / 2000)) * 2000;
const STAGGER = 35; // ms between bars on first view
/** 7720 (ribu kWh) → "7,72 jt" */
const jt = (ribu: number) => `${formatNumber(ribu / 1000, 2)} jt`;

type Series = 'current' | 'previous';
const SERIES: { key: Series; swatch: string }[] = [
  { key: 'current', swatch: 'bg-brand-blue-500/40' },
  { key: 'previous', swatch: 'bg-border-strong' }
];

/** Energi terjual per bulan vs the year before, for the months of the selected period. */
export function EnergyChart() {
  const { period, summary } = useRingkasanPeriod();
  const months = summary.months;
  const max = chartMax(months);
  const years: Record<Series, number> = { current: period.year, previous: period.year - 1 };
  const plotRef = useRef<HTMLDivElement>(null);
  const inView = useInView(plotRef, { once: true, amount: 0.5 });
  const [entered, setEntered] = useState(false);
  const [visible, setVisible] = useState<Record<Series, boolean>>({
    current: true,
    previous: true
  });
  const [active, setActive] = useState<number | null>(null);

  // After the first grow-in, drop the stagger so toggles and hovers respond instantly.
  useEffect(() => {
    if (!inView || entered) return;
    const id = setTimeout(() => setEntered(true), 700 + months.length * STAGGER);
    return () => clearTimeout(id);
  }, [inView, entered, months.length]);

  const toggle = (key: Series) =>
    setVisible((v) => {
      const next = { ...v, [key]: !v[key] };
      return next.current || next.previous ? next : v; // keep at least one series
    });

  const last = months.length - 1;
  const activeIndex = active !== null && active <= last ? active : null;
  const focused = months[activeIndex ?? last];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const current = activeIndex ?? last;
    const moves: Record<string, number> = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(last, current + 1),
      Home: 0,
      End: last
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    }
  };

  return (
    <Panel
      title='Energi terjual per bulan'
      description={`Juta kWh · ${years.current} dibanding ${years.previous}`}
      action={
        <div className='flex items-center gap-1.5' role='group' aria-label='Tampilkan seri'>
          {SERIES.map((s) => (
            <Toggle
              key={s.key}
              variant='outline'
              size='sm'
              pressed={visible[s.key]}
              onPressedChange={() => toggle(s.key)}
              className='border-border-default text-text-secondary hover:text-text-primary data-pressed:border-primary data-pressed:bg-primary/10 data-pressed:text-primary gap-1.5 rounded-full px-3 text-xs transition-colors duration-150 ease-(--ease-out)'
            >
              <span
                aria-hidden
                className={cn(
                  'size-2 rounded-[2px] transition-opacity duration-150',
                  s.swatch,
                  !visible[s.key] && 'opacity-30'
                )}
              />
              <span className='font-semibold'>{years[s.key]}</span>
            </Toggle>
          ))}
        </div>
      }
      className='flex flex-col'
    >
      <div className='relative h-[190px]'>
        {[max, max / 2, 0].map((tick, i) => (
          <div key={tick} aria-hidden>
            <span
              className='text-text-muted absolute left-0 text-xs leading-4'
              style={{ top: i * 75 }}
            >
              {formatNumber(tick / 1000)}
            </span>
            <div
              className={cn(
                'absolute right-0 left-[30px] h-px',
                tick === 0 ? 'bg-border-strong' : 'bg-border-default'
              )}
              style={{ top: 8 + i * 75 }}
            />
          </div>
        ))}

        <div
          ref={plotRef}
          tabIndex={0}
          role='slider'
          aria-orientation='horizontal'
          aria-label='Energi terjual per bulan. Panah kiri dan kanan untuk membaca tiap bulan.'
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={activeIndex ?? last}
          aria-valuetext={`${focused.month} ${years.current}: ${jt(focused.current)} kWh, ${years.previous}: ${jt(focused.previous)} kWh`}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((a) => a ?? last)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className='focus-visible:ring-ring/50 absolute right-0 left-[30px] flex rounded-md outline-none focus-visible:ring-3'
          style={{ top: 8, height: PLOT_H + 30 }}
        >
          {months.map((m, i) => (
            <MonthColumn
              key={m.month}
              data={m}
              max={max}
              order={i}
              isLatest={i === last}
              isActive={activeIndex === i}
              grown={inView}
              entered={entered}
              visible={visible}
              hideCallout={activeIndex !== null}
              onHover={() => setActive(i)}
            />
          ))}
        </div>

        {activeIndex !== null && (
          <MonthTooltip
            data={months[activeIndex]}
            years={years}
            index={activeIndex}
            count={months.length}
            visible={visible}
          />
        )}
      </div>

      {summary.growthMultiple !== null && (
        <div className='bg-brand-blue-50 mt-auto flex items-center gap-2 rounded-[10px] px-3 py-2.5'>
          <Icons.trendingUp className='text-brand-blue-600 size-4 shrink-0' />
          <p className='text-text-primary text-xs leading-4'>
            {formatNumber(summary.growthMultiple, 1)}× penjualan {period.compare}.
          </p>
        </div>
      )}
    </Panel>
  );
}

interface MonthColumnProps {
  data: MonthEnergy;
  /** Value at the top gridline. */
  max: number;
  order: number;
  isLatest: boolean;
  isActive: boolean;
  grown: boolean;
  entered: boolean;
  visible: Record<Series, boolean>;
  hideCallout: boolean;
  onHover: () => void;
}

function MonthColumn({
  data,
  max,
  order,
  isLatest,
  isActive,
  grown,
  entered,
  visible,
  hideCallout,
  onHover
}: MonthColumnProps) {
  const delay = entered ? 0 : order * STAGGER;
  const bar = (show: boolean, extraDelay = 0) => ({
    transform: `scaleY(${grown && show ? 1 : 0})`,
    opacity: show ? 1 : 0,
    transition: `transform ${entered ? 250 : 600}ms var(--ease-out) ${delay + extraDelay}ms, opacity 150ms var(--ease-out)`
  });
  const barPx = (value: number) => (value / max) * PLOT_H;
  const currentH = barPx(data.current);
  const calloutAbove = currentH + 26 <= PLOT_H;

  return (
    <div className='relative flex min-w-0 flex-1 flex-col' onPointerEnter={onHover}>
      <div
        aria-hidden
        className={cn(
          'bg-bg-subtle absolute inset-x-0.5 top-0 rounded-md transition-opacity duration-150',
          isActive ? 'opacity-100' : 'opacity-0'
        )}
        style={{ height: PLOT_H }}
      />
      <div className='relative flex items-end justify-center' style={{ height: PLOT_H }}>
        <div className='relative flex items-end'>
          <div
            className='bg-border-strong w-2 origin-bottom rounded-[2px] motion-reduce:transition-none'
            style={{ height: barPx(data.previous), ...bar(visible.previous) }}
          />
          <div
            className={cn(
              '-ml-px w-[11px] origin-bottom rounded-[3px] motion-reduce:transition-none',
              isLatest ? 'bg-brand-blue-600' : 'bg-brand-blue-500/40'
            )}
            style={{ height: currentH, ...bar(visible.current, 40) }}
          />
          {isLatest && (
            <span
              aria-hidden
              className={cn(
                'bg-brand-blue-700 text-primary-foreground absolute right-0 rounded-md px-[7px] py-[3px] text-xs leading-4 font-semibold whitespace-nowrap transition-opacity duration-150',
                grown && visible.current && !hideCallout ? 'opacity-100' : 'opacity-0'
              )}
              style={{
                bottom: calloutAbove ? currentH + 4 : currentH - 18,
                transitionDelay: entered ? '0ms' : `${order * STAGGER + 450}ms`
              }}
            >
              {jt(data.current)} kWh
            </span>
          )}
        </div>
      </div>
      <span className='text-text-muted mt-1.5 text-center text-xs leading-4' aria-hidden>
        {data.month.charAt(0)}
      </span>
    </div>
  );
}

interface MonthTooltipProps {
  data: MonthEnergy;
  years: Record<Series, number>;
  index: number;
  count: number;
  visible: Record<Series, boolean>;
}

function MonthTooltip({ data, years, index, count, visible }: MonthTooltipProps) {
  const center = ((index + 0.5) / count) * 100;
  const align = index < 2 ? 'start' : index > count - 3 ? 'end' : 'center';
  const growth = (data.current / data.previous - 1) * 100;
  return (
    <div
      role='status'
      className='bg-card ring-foreground/10 pointer-events-none absolute top-0 z-10 w-max rounded-lg px-3 py-2 text-xs leading-4 shadow-md ring-1'
      style={{
        // Positioned within the plot (which starts 30px in) and kept inside the card edges.
        left: `calc(30px + (100% - 30px) * ${center / 100})`,
        transform:
          align === 'center'
            ? 'translateX(-50%)'
            : align === 'end'
              ? 'translateX(-100%)'
              : 'translateX(-12px)'
      }}
    >
      <p className='text-text-primary font-semibold'>
        {data.month} {years.current}
      </p>
      <dl className='mt-1 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5'>
        {visible.current && (
          <>
            <dt className='text-text-secondary flex items-center gap-1.5'>
              <span className='bg-brand-blue-600 size-2 rounded-[2px]' />
              {years.current}
            </dt>
            <dd className='text-text-primary text-right font-semibold tabular-nums'>
              {jt(data.current)} kWh
            </dd>
          </>
        )}
        {visible.previous && (
          <>
            <dt className='text-text-secondary flex items-center gap-1.5'>
              <span className='bg-border-strong size-2 rounded-[2px]' />
              {years.previous}
            </dt>
            <dd className='text-text-primary text-right font-semibold tabular-nums'>
              {jt(data.previous)} kWh
            </dd>
          </>
        )}
      </dl>
      {data.previous > 0 && (
        <p
          className={cn(
            'mt-1 font-semibold',
            growth < 0 ? 'text-status-critical-text' : 'text-status-ok-text'
          )}
        >
          {growth < 0 ? '▼' : '▲'} {formatNumber(Math.abs(growth))}% dari {years.previous}
        </p>
      )}
    </div>
  );
}
