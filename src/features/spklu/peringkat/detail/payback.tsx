'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useRef, useState } from 'react';
import { AnimatedNumber } from '../../components/animated-number';
import { formatNumber, formatRupiahBillion } from '../../lib/format';
import { useSpark } from '../../store';
import type { Candidate } from '../../types';
import { HORIZON_YEARS, type ScenarioKey, type ScenarioResult, scenarios } from './model';

// Chart geometry in viewBox units (Figma 550 × 200)
const W = 550;
const H = 200;
const X0 = 44;
const X1 = 538;
const Y_TOP = 16;
const Y_BOTTOM = 168;
const STEP = 3;

const fmtSigned = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNumber(Math.abs(v))} M`;

function CashChart({ list, selected }: { list: ScenarioResult[]; selected: ScenarioKey }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverYear, setHoverYear] = useState<number | null>(null);

  const all = list.flatMap((s) => s.cumulative);
  const yMin = Math.min(-STEP, Math.floor(Math.min(...all) / STEP) * STEP);
  const yMax = Math.max(STEP * 2, Math.ceil(Math.max(...all) / STEP) * STEP);
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax; v += STEP) ticks.push(v);

  const x = (year: number) => X0 + (year / HORIZON_YEARS) * (X1 - X0);
  const y = (v: number) => Y_TOP + ((yMax - v) / (yMax - yMin)) * (Y_BOTTOM - Y_TOP);
  const zero = y(0);
  const current = list.find((s) => s.key === selected)!;
  const bepInside = current.paybackYears <= HORIZON_YEARS;
  const bepX = x(Math.min(current.paybackYears, HORIZON_YEARS));
  const bepLabel = bepInside
    ? `BEP ${formatNumber(current.paybackYears, 1)} th`
    : `BEP > ${HORIZON_YEARS} th`;
  const labelW = 14 + bepLabel.length * 6.2;
  const labelX = Math.min(Math.max(bepX - labelW / 2, X0), X1 - labelW);

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const vx = ((e.clientX - box.left) / box.width) * W;
    const year = Math.round(((vx - X0) / (X1 - X0)) * HORIZON_YEARS);
    setHoverYear(year >= 0 && year <= HORIZON_YEARS ? year : null);
  };

  return (
    <div className='relative'>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className='h-auto w-full overflow-visible'
        role='img'
        aria-label={`Arus kas kumulatif 10 tahun, skenario ${current.label}: balik modal ${bepInside ? `${formatNumber(current.paybackYears, 1)} tahun` : `lebih dari ${HORIZON_YEARS} tahun`}.`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHoverYear(null)}
      >
        {/* Loss zone */}
        <rect
          x={X0}
          y={zero}
          width={X1 - X0}
          height={Y_BOTTOM - zero}
          style={{ fill: 'var(--status-critical)', fillOpacity: 0.06 }}
        />
        {ticks.map((v) => (
          <g key={v}>
            <line
              x1={X0}
              x2={X1}
              y1={y(v)}
              y2={y(v)}
              strokeWidth={v === 0 ? 1.5 : 1}
              style={{ stroke: v === 0 ? 'var(--text-secondary)' : 'var(--border-default)' }}
            />
            <text
              x={X0 - 6}
              y={y(v)}
              textAnchor='end'
              dominantBaseline='middle'
              className='fill-text-muted text-xs'
            >
              {fmtSigned(v)}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10].map((yr) => (
          <text
            key={yr}
            x={x(yr)}
            y={H - 6}
            textAnchor='middle'
            className='fill-text-muted text-xs'
          >
            th {yr}
          </text>
        ))}
        <text x={X0 + 6} y={Y_TOP + 12} className='fill-status-ok-text text-xs'>
          Sudah untung
        </text>
        <text x={X0 + 6} y={Y_BOTTOM - 6} className='fill-status-critical-text text-xs'>
          Masih rugi
        </text>

        {/* Hover guide */}
        {hoverYear !== null && (
          <line
            x1={x(hoverYear)}
            x2={x(hoverYear)}
            y1={Y_TOP}
            y2={Y_BOTTOM}
            strokeDasharray='3 3'
            style={{ stroke: 'var(--border-strong)' }}
          />
        )}

        {/* Lines: others dashed underneath, selected solid on top */}
        {list
          .toSorted((a, b) => Number(a.key === selected) - Number(b.key === selected))
          .map((s) => {
            const on = s.key === selected;
            return (
              <polyline
                key={s.key}
                points={s.cumulative.map((v, yr) => `${x(yr)},${y(v)}`).join(' ')}
                fill='none'
                strokeWidth={on ? 2.5 : 1.5}
                strokeDasharray={on ? undefined : '6 4'}
                strokeLinecap='round'
                className='transition-[stroke,stroke-width] duration-200 ease-(--ease-out)'
                style={{ stroke: on ? 'var(--brand-blue-600)' : 'var(--text-muted)' }}
              />
            );
          })}

        {/* BEP points */}
        {list
          .filter((s) => s.paybackYears <= HORIZON_YEARS)
          .map((s) => (
            <circle
              key={s.key}
              cx={x(s.paybackYears)}
              cy={zero}
              r={s.key === selected ? 5.5 : 4}
              strokeWidth={2}
              className='transition-[r,stroke] duration-200 ease-(--ease-out)'
              style={{
                fill: 'var(--card)',
                stroke: s.key === selected ? 'var(--brand-blue-600)' : 'var(--text-muted)'
              }}
            />
          ))}

        {/* Moving BEP label */}
        <g
          className='transition-transform duration-500 ease-(--ease-in-out) motion-reduce:transition-none'
          style={{ transform: `translate(${labelX}px, ${zero + 10}px)` }}
        >
          <rect width={labelW} height={22} rx={6} style={{ fill: 'var(--brand-blue-700)' }} />
          <text x={labelW / 2} y={15} textAnchor='middle' className='fill-white text-xs'>
            {bepLabel}
          </text>
        </g>

        {hoverYear !== null && (
          <g
            style={{
              transform: `translate(${x(hoverYear)}px, ${y(current.cumulative[hoverYear])}px)`
            }}
          >
            <circle r={4} style={{ fill: 'var(--brand-blue-600)' }} />
          </g>
        )}
      </svg>
      {hoverYear !== null && (
        <div
          aria-hidden
          className='bg-popover border-border-default text-text-primary pointer-events-none absolute top-0 rounded-lg border px-2 py-1 text-xs leading-4 shadow-md'
          style={{
            left: `${(x(hoverYear) / W) * 100}%`,
            transform: `translateX(${hoverYear > 6 ? '-105%' : '5%'})`
          }}
        >
          <span className='text-text-muted'>Tahun {hoverYear} · </span>
          <span className='font-semibold tabular-nums'>
            {formatRupiahBillion(current.cumulative[hoverYear])}
          </span>
        </div>
      )}
    </div>
  );
}

export function Payback({ candidate }: { candidate: Candidate }) {
  const { data } = useSpark();
  const list = scenarios(candidate, data.tariffRp);
  const [selected, setSelected] = useState<ScenarioKey>('moderat');
  const current = list.find((s) => s.key === selected)!;

  return (
    <section
      aria-labelledby='balik-modal-title'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <header>
        <h2
          id='balik-modal-title'
          className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
        >
          Kapan balik modal?
        </h2>
        <p className='text-text-muted mt-0.5 text-xs leading-4'>
          3 skenario pemakaian · pilih untuk melihat arus kasnya
        </p>
      </header>

      <RadioGroup
        aria-label='Skenario pemakaian'
        value={selected}
        onValueChange={(v) => setSelected(v as ScenarioKey)}
        className='grid gap-2.5 sm:grid-cols-3'
      >
        {list.map((s) => (
          <label
            key={s.key}
            htmlFor={`skenario-${s.key}`}
            className='border-border-default bg-card has-data-checked:border-primary has-data-checked:bg-primary/5 hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors duration-150 ease-(--ease-out)'
          >
            <RadioGroupItem id={`skenario-${s.key}`} value={s.key} className='mt-px' />
            <span className='flex min-w-0 flex-col gap-1'>
              <span className='flex items-center gap-1.5'>
                <span className='text-text-primary text-xs leading-4 font-semibold'>{s.label}</span>
                {s.key === 'moderat' && (
                  <span className='bg-brand-blue-600 text-primary-foreground rounded px-1.5 py-px text-xs leading-4'>
                    Acuan
                  </span>
                )}
              </span>
              <span className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
                {s.paybackYears > 99 ? '> 99 tahun' : `${formatNumber(s.paybackYears, 1)} tahun`}
              </span>
              <span className='text-text-muted text-xs leading-4'>
                {formatNumber(s.kwhPerDay)} kWh/hari
              </span>
            </span>
          </label>
        ))}
      </RadioGroup>

      <CashChart list={list} selected={selected} />

      <dl className='bg-bg-ground grid grid-cols-2 gap-3 rounded-xl px-3.5 py-3 sm:flex sm:gap-0'>
        <Stat label='Investasi awal' note='mesin, sipil & sambung'>
          {formatRupiahBillion(candidate.capexBillion)}
        </Stat>
        <Stat label='Margin bersih' note='setelah biaya'>
          <AnimatedNumber
            value={current.monthlyMarginMillion}
            format={(v) => `Rp ${formatNumber(v)} jt/bln`}
          />
        </Stat>
        <Stat label='NPV 10 tahun' note='diskonto 10%'>
          <AnimatedNumber value={current.npvBillion} format={(v) => formatRupiahBillion(v)} />
        </Stat>
        <Stat label='IRR' note='per tahun'>
          <AnimatedNumber
            value={current.irrPct}
            format={(v) => (v < 0.05 ? '< 0%' : `${formatNumber(v, 1)}%`)}
          />
        </Stat>
      </dl>
    </section>
  );
}

function Stat({
  label,
  note,
  children
}: {
  label: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div className='border-border-default flex min-w-0 flex-1 flex-col gap-0.5 sm:px-3 sm:first:pl-0 sm:not-first:border-l'>
      <dt className='text-text-secondary text-xs leading-4'>{label}</dt>
      <dd className='text-text-primary text-sm leading-5 font-semibold'>{children}</dd>
      <dd className='text-text-muted text-xs leading-4'>{note}</dd>
    </div>
  );
}
