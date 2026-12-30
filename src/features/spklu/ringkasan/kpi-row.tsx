'use client';

import { AnimatedNumber } from '../components/animated-number';
import { KpiCard } from '../components/kpi-card';
import { formatNumber, formatRupiahBillion } from '../lib/format';
import { useSpark } from '../store';
import { useRingkasanPeriod } from './period-context';

// The 30px headline shrinks only when the card itself gets narrow (1280 with the sidebar open).
const valueClass = 'text-[20px] @[150px]:text-[24px] @[168px]:text-[30px]';

/** "▲ 12,5%" with the card's trend; nothing when there is no earlier figure to compare with. */
function change(value: number | null, unit: string, digits = 0) {
  if (value === null) return {};
  const down = value < 0;
  return {
    delta: `${down ? '▼' : '▲'} ${formatNumber(Math.abs(value), digits)}${unit}`,
    trend: down ? ('down' as const) : ('up' as const)
  };
}

export function KpiRow() {
  const { data } = useSpark();
  const { period, summary: s } = useRingkasanPeriod();

  const cards = [
    {
      label: 'SPKLU beroperasi',
      value: (
        <>
          <AnimatedNumber value={s.units} /> unit
        </>
      ),
      ...change(s.unitsAdded, ' unit'),
      compare: `di ${formatNumber(s.locations)} lokasi`
    },
    {
      label: 'Energi terjual',
      value: (
        <>
          <AnimatedNumber value={s.energyMillion} digits={2} /> jt kWh
        </>
      ),
      ...change(s.energyGrowthPct, '%', 1),
      compare: `vs ${period.compare}`
    },
    {
      label: 'Nilai transaksi',
      value: <AnimatedNumber value={s.transactionBillion} format={(v) => formatRupiahBillion(v)} />,
      ...change(s.transactionGrowthPct, '%'),
      compare: `vs ${period.compare}`
    },
    {
      label: 'Rata-rata keterpakaian',
      value: <AnimatedNumber value={s.utilizationPct} format={(v) => `${formatNumber(v, 1)}%`} />,
      ...change(s.utilizationDelta, ' poin', 1),
      compare: `target ${formatNumber(data.utilTargetPct)}%`
    },
    {
      label: 'Mobil listrik di Jawa',
      value: <AnimatedNumber value={s.evCars} />,
      ...change(s.evGrowthPct, '%'),
      compare: 'setahun, perkiraan'
    }
  ];

  return (
    <div className='grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5'>
      {cards.map(({ value, ...card }) => (
        <KpiCard
          key={card.label}
          className='@container'
          value={<span className={valueClass}>{value}</span>}
          {...card}
        />
      ))}
    </div>
  );
}
