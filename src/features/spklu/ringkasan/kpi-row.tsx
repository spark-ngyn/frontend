'use client';

import { AnimatedNumber } from '../components/animated-number';
import { KpiCard } from '../components/kpi-card';
import { formatNumber, formatRupiahBillion } from '../lib/format';
import { UTIL_TARGET } from './data';
import { useRingkasanPeriod } from './period-context';

// The 30px headline shrinks only when the card itself gets narrow (1280 with the sidebar open).
const valueClass = 'text-[20px] @[150px]:text-[24px] @[168px]:text-[30px]';

export function KpiRow() {
  const { period, summary: s } = useRingkasanPeriod();
  const utilDown = s.utilizationDelta < 0;

  const cards = [
    {
      label: 'SPKLU beroperasi',
      value: (
        <>
          <AnimatedNumber value={s.units} /> unit
        </>
      ),
      delta: `▲ ${formatNumber(s.unitsAdded)} unit`,
      compare: `di ${formatNumber(s.locations)} lokasi`
    },
    {
      label: 'Energi terjual',
      value: (
        <>
          <AnimatedNumber value={s.energyMillion} digits={2} /> jt kWh
        </>
      ),
      delta: `▲ ${formatNumber(s.energyGrowthPct, 1)}%`,
      compare: `vs ${period.compare}`
    },
    {
      label: 'Nilai transaksi',
      value: <AnimatedNumber value={s.transactionBillion} format={(v) => formatRupiahBillion(v)} />,
      delta: `▲ ${formatNumber(s.transactionGrowthPct)}%`,
      compare: `vs ${period.compare}`
    },
    {
      label: 'Rata-rata keterpakaian',
      value: <AnimatedNumber value={s.utilizationPct} format={(v) => `${formatNumber(v, 1)}%`} />,
      delta: `${utilDown ? '▼' : '▲'} ${formatNumber(Math.abs(s.utilizationDelta), 1)} poin`,
      trend: utilDown ? ('down' as const) : ('up' as const),
      compare: `target ${UTIL_TARGET}%`
    },
    {
      label: 'Mobil listrik terdaftar',
      value: <AnimatedNumber value={s.evRegistered} />,
      delta: `▲ ${formatNumber(s.evGrowthPct)}%`,
      compare: s.evSource
    }
  ];

  return (
    <div className='grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5'>
      {cards.map((card) => (
        <KpiCard
          key={card.label}
          className='@container'
          label={card.label}
          value={<span className={valueClass}>{card.value}</span>}
          delta={card.delta}
          trend={card.trend ?? 'up'}
          compare={card.compare}
        />
      ))}
    </div>
  );
}
