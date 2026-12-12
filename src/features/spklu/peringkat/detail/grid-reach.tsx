import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { GRID_META, GridBadge } from '../../components/badges';
import { UTILIZATION_LABEL } from '../../components/pins';
import { getFeeder } from '../../data/network';
import { formatNumber, formatRupiahBillion } from '../../lib/format';
import type { Candidate } from '../../types';
import { formatDistance, gridFacts, reachFacts } from './model';

const ADD_FILL = {
  ok: 'bg-status-ok/40',
  warn: 'bg-status-warn/40',
  critical: 'bg-status-critical/40'
} as const;

const scale = (pct: number) => Math.max(0, Math.min(100, pct)) / 100;

export function GridReadiness({ candidate }: { candidate: Candidate }) {
  const facts = gridFacts(candidate, getFeeder(candidate.feederId));
  const f = facts.feeder;
  const fill = f ? GRID_META[f.statusAfter].fill : 'bg-primary';

  return (
    <section
      aria-labelledby='jaringan-title'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <header className='flex items-start gap-3'>
        <div className='min-w-0 flex-1'>
          <h2
            id='jaringan-title'
            className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
          >
            Kesiapan jaringan listrik
          </h2>
          <p className='text-text-muted mt-0.5 text-xs leading-4'>
            {f ? `Penyulang ${f.name} · ${f.substation}` : 'Penyulang belum terpetakan'}
          </p>
        </div>
        <GridBadge value={candidate.grid} />
      </header>

      {f && (
        <div className='flex flex-col gap-2'>
          <div className='text-text-primary flex items-start justify-between gap-3 text-sm leading-5'>
            <span>Beban penyulang: sekarang → setelah SPKLU</span>
            <span className='font-semibold whitespace-nowrap tabular-nums'>
              {formatNumber(f.nowPct)}% → {formatNumber(f.afterPct)}%
            </span>
          </div>
          <div
            role='meter'
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(f.afterPct)}
            aria-label={`Beban setelah SPKLU ${formatNumber(f.afterPct)}%, batas aman ${f.safePct}%`}
            className='bg-bg-ground relative h-5 overflow-hidden rounded-md'
          >
            <div
              className={cn('absolute inset-0 origin-left', ADD_FILL[f.statusAfter])}
              style={{ transform: `scaleX(${scale(f.afterPct)})` }}
            />
            <div
              className={cn('absolute inset-0 origin-left', fill)}
              style={{ transform: `scaleX(${scale(f.nowPct)})` }}
            />
            <div
              aria-hidden
              className='bg-status-critical absolute inset-y-0 w-0.5'
              style={{ left: `${f.safePct}%` }}
            />
          </div>
          <ul className='text-text-secondary flex flex-wrap gap-x-3.5 gap-y-1 text-xs leading-4'>
            <li className='flex items-center gap-1.5'>
              <span aria-hidden className={cn('size-2.5 rounded-[2px]', fill)} />
              Beban sekarang {formatNumber(f.nowMw, 1)} MW
            </li>
            <li className='flex items-center gap-1.5'>
              <span aria-hidden className={cn('size-2.5 rounded-[2px]', ADD_FILL[f.statusAfter])} />
              Tambahan SPKLU {formatNumber(f.addMw, 2)} MW
            </li>
            <li className='flex items-center gap-1.5'>
              <span aria-hidden className='bg-status-critical size-2.5 rounded-[2px]' />
              Batas aman {f.safePct}%
            </li>
          </ul>
        </div>
      )}

      <dl className='bg-bg-ground grid grid-cols-3 rounded-xl px-3.5 py-3'>
        {[
          { label: 'Jarak ke jaringan TM', value: `${formatNumber(facts.distanceM)} m` },
          {
            label: 'Biaya sambung',
            value:
              facts.connectMillion >= 1000
                ? formatRupiahBillion(facts.connectMillion / 1000)
                : `Rp ${formatNumber(facts.connectMillion)} jt`
          },
          { label: 'Gangguan 12 bulan', value: `${facts.outages} kali` }
        ].map((s) => (
          <div
            key={s.label}
            className='border-border-default flex min-w-0 flex-col gap-0.5 px-3 first:pl-0 not-first:border-l'
          >
            <dt className='text-text-secondary text-xs leading-4'>{s.label}</dt>
            <dd className='text-text-primary text-sm leading-5 font-semibold'>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Reach({ candidate }: { candidate: Candidate }) {
  const { stations, places, reachKm } = reachFacts(candidate);
  const [first, ...rest] = stations;
  const stationText = first
    ? `${stations.length} · ${first.name} (${formatDistance(first.km)} · ${first.machines} mesin, ${UTILIZATION_LABEL[first.utilization].toLowerCase()})${
        rest.length ? `, ${rest.map((s) => `${s.name} (${formatDistance(s.km)})`).join(', ')}` : ''
      }`
    : 'Belum ada · celah pasokan terbuka';

  const items = [
    {
      icon: <Icons.car className='size-[18px]' />,
      tone: 'bg-brand-blue-50 text-brand-blue-600',
      label: 'Mobil listrik terdaftar',
      value: `${formatNumber(candidate.evWithin10Min)} kendaraan`
    },
    {
      icon: <Icons.plug className='size-[18px]' />,
      tone: 'bg-status-critical-bg text-status-critical-text',
      label: 'SPKLU lain dalam jangkauan',
      value: stationText
    },
    {
      icon: <Icons.building className='size-[18px]' />,
      tone: 'bg-brand-teal-100 text-brand-teal-600',
      label: 'Tempat ramai di sekitar',
      value: places.map((p) => `${p.name} (${formatDistance(p.km)})`).join(', ')
    }
  ];

  return (
    <section
      aria-labelledby='jangkauan-title'
      className='bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-5'
    >
      <header>
        <h2
          id='jangkauan-title'
          className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
        >
          Jangkauan 10 menit berkendara
        </h2>
        <p className='text-text-muted mt-0.5 text-xs leading-4'>
          Yang terlayani dalam radius ±{formatNumber(reachKm)} km dari titik ini
        </p>
      </header>
      <ul className='flex flex-col gap-4'>
        {items.map((it) => (
          <li key={it.label} className='flex items-center gap-3'>
            <span className={cn('grid size-9 shrink-0 place-items-center rounded-[10px]', it.tone)}>
              {it.icon}
            </span>
            <div className='min-w-0'>
              <p className='text-text-muted text-xs leading-4'>{it.label}</p>
              <p className='text-text-primary text-sm leading-5 font-semibold'>{it.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
