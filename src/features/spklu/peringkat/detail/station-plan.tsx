import { cn } from '@/lib/utils';
import { StationIllustration } from '../../components/station-illustration';
import { formatNumber } from '../../lib/format';
import type { Candidate } from '../../types';
import { planFacts } from './model';

interface Tile {
  count: number;
  title: string;
  lines: [string, string];
  className: string;
  titleClass: string;
}

export function StationPlan({ candidate }: { candidate: Candidate }) {
  const plan = planFacts(candidate);
  const tiles: Tile[] = [
    {
      count: plan.dc,
      title: 'Cepat · DC 50 kW',
      lines: ['CCS2 + CHAdeMO', '2 mobil · ±40–60 mnt'],
      className: 'bg-brand-blue-50',
      titleClass: 'text-brand-blue-700'
    },
    {
      count: plan.ac,
      title: 'Biasa · AC 22 kW',
      lines: ['Type 2', '1 mobil · ±3 jam'],
      className: 'bg-brand-teal-100',
      titleClass: 'text-brand-teal-600'
    },
    {
      count: plan.motorSockets,
      title: 'Colokan motor',
      lines: [`Roda 2 · ${plan.motorSockets} colokan`, `${plan.motorSockets} motor · ±2 jam`],
      className: 'bg-bg-ground',
      titleClass: 'text-text-primary'
    }
  ].filter((t): t is Tile => t.count > 0);

  const together = [
    plan.cars ? `${plan.cars} mobil` : null,
    plan.motorSockets ? `${plan.motorSockets} motor` : null
  ]
    .filter(Boolean)
    .join(' + ');

  const legend = [
    { show: plan.dc > 0, swatch: 'bg-brand-blue-600', label: 'Cepat 50 kW · DC' },
    { show: plan.ac > 0, swatch: 'bg-brand-teal-600', label: 'Biasa 22 kW · AC' },
    { show: plan.motorSockets > 0, swatch: 'bg-text-secondary', label: 'Motor · roda 2' }
  ].filter((l) => l.show);

  return (
    <section
      aria-labelledby='saran-mesin-title'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <header>
        <h2
          id='saran-mesin-title'
          className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
        >
          Saran mesin & kebutuhan lahan
        </h2>
        <p className='text-text-muted mt-0.5 text-xs leading-4'>Sesuai pola pengguna sekitar</p>
      </header>

      <ul className={cn('grid gap-2.5', tiles.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {tiles.map((t) => (
          <li key={t.title} className={cn('flex flex-col gap-0.5 rounded-xl p-3.5', t.className)}>
            <p className={cn('text-[30px] leading-9 font-bold tracking-[-0.02em]', t.titleClass)}>
              {t.count}×
            </p>
            <p className={cn('text-sm leading-5 font-semibold', t.titleClass)}>{t.title}</p>
            <p className='text-text-secondary text-xs leading-4'>
              {t.lines[0]}
              <br />
              {t.lines[1]}
            </p>
          </li>
        ))}
      </ul>

      <div className='bg-bg-illustration flex flex-col gap-1.5 rounded-xl p-3.5'>
        <div className='flex items-center gap-2'>
          <div className='min-w-0 flex-1'>
            <p className='text-text-secondary text-xs leading-4'>Bisa mengisi bersamaan</p>
            <p className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
              {together}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-text-secondary text-xs leading-4'>Butuh lahan</p>
            <p className='text-text-primary text-xl leading-[26px] font-bold tracking-[-0.01em]'>
              ±{formatNumber(plan.landM2)} m²
            </p>
          </div>
        </div>
        <StationIllustration plan={candidate.plan} className='aspect-[15/8] w-full' />
        <p className='text-text-secondary text-xs leading-4'>
          ≈ {plan.courts} lapangan bulu tangkis
          {plan.dc > 0 ? ' · 1 mesin cepat = 2 mobil, daya dibagi' : ''}
        </p>
      </div>

      <ul className='flex flex-wrap gap-x-3.5 gap-y-1.5'>
        {legend.map((l) => (
          <li
            key={l.label}
            className='text-text-secondary flex items-center gap-1.5 text-xs leading-4'
          >
            <span aria-hidden className={cn('size-2.5 rounded-[2px]', l.swatch)} />
            {l.label}
          </li>
        ))}
      </ul>

      <p className='bg-bg-ground text-text-secondary rounded-xl px-3.5 py-3 text-xs leading-4'>
        {plan.note}
      </p>
    </section>
  );
}
