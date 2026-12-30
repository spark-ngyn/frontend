'use client';

// Floating card for the clicked point (Figma "Kartu titik terpilih"): a candidate site, an
// existing SPKLU, or one 500 m demand hexagon.
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { AnimatedNumber } from '../components/animated-number';
import { RecBadge } from '../components/badges';
import { UTILIZATION_LABEL } from '../components/pins';
import { getFeeder, type SparkData } from '../lib/dataset';
import type { Hex } from '../lib/demand-grid';
import { formatNumber } from '../lib/format';
import { distanceKm } from '../lib/geo';
import { feederStatus } from '../lib/grid';
import { regionAt } from '../lib/region';
import { useSpark } from '../store';
import type {
  ExistingStation,
  MapPoint,
  Recommendation,
  ScoredCandidate,
  Utilization
} from '../types';
import { DEMAND_LABEL, REACH_RINGS } from './data';

export type Selection =
  | { kind: 'candidate'; candidate: ScoredCandidate }
  | { kind: 'station'; station: ExistingStation }
  | { kind: 'hex'; hex: Hex };

function selectionLabel(selection: Selection) {
  if (selection.kind === 'candidate') return siteTitle(selection.candidate);
  if (selection.kind === 'station') return `SPKLU ${selection.station.name}`;
  return `Area sekitar ${selection.hex.area}`;
}

const SCORE_TEXT: Record<Recommendation, string> = {
  invest: 'text-rec-invest-text',
  partnership: 'text-rec-partner-text',
  optimize: 'text-rec-optimize-text',
  explore: 'text-rec-explore-text'
};

const UTIL_CHIP: Record<Utilization, { chip: string; dot: string; text: string }> = {
  padat: {
    chip: 'bg-status-critical-bg text-status-critical-text',
    dot: 'bg-status-critical',
    text: 'text-status-critical-text'
  },
  normal: {
    chip: 'bg-brand-blue-50 text-brand-blue-700',
    dot: 'bg-brand-blue-600',
    text: 'text-brand-blue-700'
  },
  sepi: {
    chip: 'bg-rec-explore-bg text-rec-explore-text',
    dot: 'bg-rec-explore',
    text: 'text-rec-explore-text'
  }
};

// Both buttons share the row and grow to fill it; when they no longer fit side by side the
// second one drops to its own full-width row instead of overflowing the card.
const BUTTON = 'h-9 flex-auto gap-2 rounded-lg px-3.5 text-sm font-semibold whitespace-nowrap';
const PRIMARY = cn(BUTTON, 'bg-brand-blue-600 hover:bg-brand-blue-700 text-white');
const OUTLINE = cn(BUTTON, 'border-border-strong bg-card text-text-primary');
const ACTIONS = 'flex flex-wrap gap-2';

function km(value: number) {
  return `${formatNumber(value, 1)} km`;
}

/** Items by distance from a point, nearest first. */
function byDistance<T extends { position: MapPoint }>(items: T[], from: MapPoint) {
  return items
    .map((item) => ({ item, km: distanceKm(item.position, from) }))
    .toSorted((a, b) => a.km - b.km);
}

/** Cars in the demand grid within a 10-minute drive; null where there is no grid. */
function evWithin10Min(data: SparkData, p: MapPoint) {
  const near = data.grid.hexes.filter((h) => Math.hypot(h.x - p.x, h.y - p.y) <= REACH_RINGS[1].r);
  return near.length > 0 ? near.reduce((sum, h) => sum + h.ev, 0) : null;
}

/** "Kawasan Citraland Barat", but street and SPKLU names stay as they are. */
function siteTitle(c: ScoredCandidate) {
  return /^(Jl\.|SPKLU)/.test(c.name) ? c.name : `Kawasan ${c.name}`;
}

function gridReason(data: SparkData, c: ScoredCandidate) {
  const feeder = getFeeder(data, c.feederId);
  if (!feeder) return 'Data penyulang belum tersedia';
  const status = feederStatus(feeder.loadPct);
  const state =
    status === 'ok' ? 'masih longgar' : status === 'warn' ? 'mendekati batas' : 'sudah penuh';
  return `Penyulang terdekat ${state}, beban ${feeder.loadPct}%`;
}

interface SelectionCardProps {
  selection: Selection;
  candidates: ScoredCandidate[];
  onClose: () => void;
  onSelectCandidate: (candidate: ScoredCandidate) => void;
  className?: string;
}

export function SelectionCard({
  selection,
  candidates,
  onClose,
  onSelectCandidate,
  className
}: SelectionCardProps) {
  const reduce = useReducedMotion();
  const from = reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 };

  return (
    <motion.div
      role='dialog'
      aria-label={selectionLabel(selection)}
      data-map-interactive
      initial={from}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ ...from, transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] } }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      style={{ transformOrigin: 'top right' }}
      className={cn(
        'bg-card border-border-default flex w-[304px] flex-col gap-3 rounded-[14px] border p-4 shadow-lg',
        className
      )}
    >
      {selection.kind === 'candidate' ? (
        <CandidateBody candidate={selection.candidate} onClose={onClose} />
      ) : selection.kind === 'hex' ? (
        <HexBody
          key={selection.hex.id}
          hex={selection.hex}
          candidates={candidates}
          onClose={onClose}
          onSelectCandidate={onSelectCandidate}
        />
      ) : (
        <StationBody
          station={selection.station}
          candidates={candidates}
          onClose={onClose}
          onSelectCandidate={onSelectCandidate}
        />
      )}
    </motion.div>
  );
}

function CardHeader({
  title,
  subtitle,
  onClose
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
}) {
  return (
    <div className='flex items-start gap-2.5'>
      <div className='min-w-0 flex-1'>
        <p className='text-text-primary truncate text-sm leading-5 font-semibold'>{title}</p>
        <p className='text-text-muted mt-0.5 truncate text-xs leading-4'>{subtitle}</p>
      </div>
      <Button
        type='button'
        variant='ghost'
        size='icon-xs'
        aria-label='Tutup kartu'
        onClick={onClose}
        className='text-text-secondary -mt-0.5 -mr-1'
      >
        <Icons.close className='size-4' />
      </Button>
    </div>
  );
}

function Reason({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className='text-text-primary flex items-start gap-2 text-xs leading-4'>
      <span className='text-brand-teal-600 shrink-0 [&_svg]:size-4'>{icon}</span>
      <span className='min-w-0 flex-1'>{children}</span>
    </li>
  );
}

function CandidateBody({
  candidate: c,
  onClose
}: {
  candidate: ScoredCandidate;
  onClose: () => void;
}) {
  const { data } = useSpark();
  const [near] = byDistance(
    data.stations.filter((s) => s.id !== c.id),
    c.position
  );
  return (
    <>
      <CardHeader
        title={siteTitle(c)}
        subtitle={`${c.address.split(',')[0]}, ${c.district}`}
        onClose={onClose}
      />
      <div className='flex items-center gap-2.5'>
        <p className='flex items-end gap-0.5'>
          <AnimatedNumber
            value={c.score}
            className={cn(
              'text-[30px] leading-9 font-bold tracking-[-0.02em] transition-colors duration-200',
              SCORE_TEXT[c.recommendation]
            )}
          />
          <span className='text-text-muted text-sm leading-5'>/100</span>
        </p>
        <RecBadge value={c.recommendation} className='ml-auto' />
      </div>
      <div className='flex flex-col gap-2'>
        <p className='text-text-secondary text-xs leading-4 font-semibold'>
          Kenapa direkomendasikan
        </p>
        <ul className='flex flex-col gap-2'>
          <Reason icon={<Icons.car />}>
            {formatNumber(c.evWithin10Min)} mobil listrik dalam 10 menit berkendara
          </Reason>
          {near && (
            <Reason icon={<Icons.plug />}>
              SPKLU terdekat {km(near.km)} ({near.item.name},{' '}
              {UTILIZATION_LABEL[near.item.utilization].toLowerCase()})
            </Reason>
          )}
          <Reason icon={<Icons.zap />}>{gridReason(data, c)}</Reason>
        </ul>
      </div>
      <p className='bg-brand-blue-50 text-brand-blue-700 rounded-[10px] px-2.5 py-2 text-xs leading-4 font-semibold'>
        Saran: {c.plan.dc} DC 50 kW + {c.plan.ac} AC 22 kW · BEP ±{formatNumber(c.paybackYears, 1)}{' '}
        tahun
      </p>
      <div className={ACTIONS}>
        <Link href={`/dashboard/peringkat/${c.id}`} className={cn(buttonVariants(), PRIMARY)}>
          Lihat detail
          <Icons.arrowRight />
        </Link>
        <Link
          href={`/dashboard/simulasi?kandidat=${c.id}`}
          className={cn(buttonVariants({ variant: 'outline' }), OUTLINE)}
        >
          Simulasikan
          <Icons.pinPlus />
        </Link>
      </div>
    </>
  );
}

/** Candidates further than this are not "nearby" (most stations are outside UP3 Surabaya Barat). */
const NEAR_CANDIDATE_KM = 8;

const STATION_ADVICE: Record<Utilization, string> = {
  padat: 'Saran: tambah 2 mesin DC atau buka lokasi baru di dekatnya',
  normal: 'Saran: pertahankan, pantau antrean tiap bulan',
  sepi: 'Saran: promosikan atau pindahkan mesin ke lokasi yang lebih ramai'
};

function StationBody({
  station: s,
  candidates,
  onClose,
  onSelectCandidate
}: {
  station: ExistingStation;
  candidates: ScoredCandidate[];
  onClose: () => void;
  onSelectCandidate: (candidate: ScoredCandidate) => void;
}) {
  const { data, openArea } = useSpark();
  /** Feeder data exists only for UP3 areas with detail data. */
  const gridArea = regionAt(data.regions, s.position);
  const tone = UTIL_CHIP[s.utilization];
  const evNearby = evWithin10Min(data, s.position);
  const nearest = byDistance(
    candidates.filter((c) => c.id !== s.id),
    s.position
  ).find((c) => c.km <= NEAR_CANDIDATE_KM);

  return (
    <>
      <CardHeader
        title={`SPKLU ${s.name}`}
        subtitle={`${s.city}, ${s.province} · ${s.machines} mesin, hingga ${s.maxKw} kW`}
        onClose={onClose}
      />
      <div className='flex items-center gap-2.5'>
        <p className='flex items-end gap-0.5'>
          <AnimatedNumber
            value={s.utilPct}
            format={(v) => formatNumber(v, 1)}
            className={cn('text-[30px] leading-9 font-bold tracking-[-0.02em]', tone.text)}
          />
          <span className='text-text-muted text-sm leading-5'>% waktu dipakai</span>
        </p>
        <span
          className={cn(
            'ml-auto inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs leading-4 font-semibold whitespace-nowrap',
            tone.chip
          )}
        >
          <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
          {UTILIZATION_LABEL[s.utilization]}
        </span>
      </div>
      <div className='flex flex-col gap-2'>
        <p className='text-text-secondary text-xs leading-4 font-semibold'>Perkiraan pemakaian</p>
        <ul className='flex flex-col gap-2'>
          <Reason icon={<Icons.zap />}>
            ±{formatNumber(s.kwhPerMonth)} kWh per bulan, ±{formatNumber(s.sessionsPerDay, 1)}{' '}
            pengisian per hari
          </Reason>
          <Reason icon={<Icons.clock />}>
            {s.queuePct > 0 ? `Ada antrean ${s.queuePct}% dari jam operasi` : 'Jarang ada antrean'}
          </Reason>
          {evNearby !== null && (
            <Reason icon={<Icons.car />}>
              {formatNumber(evNearby)} mobil listrik dalam 10 menit berkendara
            </Reason>
          )}
          {nearest && (
            <Reason icon={<Icons.pinPlus />}>
              Kandidat terdekat: {nearest.item.name} ({km(nearest.km)}, skor {nearest.item.score})
            </Reason>
          )}
        </ul>
      </div>
      <p className='bg-brand-blue-50 text-brand-blue-700 rounded-[10px] px-2.5 py-2 text-xs leading-4 font-semibold'>
        {STATION_ADVICE[s.utilization]}
      </p>
      <p className='text-text-muted text-xs leading-4'>
        {s.source === 'osm'
          ? 'Lokasi dari OpenStreetMap. '
          : 'Lokasi dari daftar SPKLU PLN UID Jatim. '}
        {s.approx && 'Titik perkiraan di tingkat kecamatan. '}
        Angka pemakaian adalah perkiraan model.
      </p>
      <div className={ACTIONS}>
        {gridArea && (
          <Link
            href='/dashboard/jaringan'
            onClick={() => openArea(gridArea.id)}
            className={cn(buttonVariants(), PRIMARY)}
          >
            Lihat jaringan
            <Icons.arrowRight />
          </Link>
        )}
        {nearest && (
          <Button
            type='button'
            variant='outline'
            className={OUTLINE}
            onClick={() => onSelectCandidate(nearest.item)}
          >
            Kandidat terdekat
          </Button>
        )}
      </div>
    </>
  );
}

/** What to do in this 500 m area, from demand and the distance to the nearest SPKLU. */
function hexAdvice(hex: Hex, stationKm: number) {
  if (hex.level >= 4 && stationKm > 2)
    return 'Permintaan tinggi tapi SPKLU jauh: cari lahan di sini';
  if (hex.level >= 4) return 'Permintaan tinggi, SPKLU dekat: pantau antrean SPKLU terdekat';
  if (hex.level === 3 && stationKm > 3)
    return 'Permintaan sedang dan belum terlayani: kandidat jangka menengah';
  return 'Permintaan masih rendah: cukup dipantau tiap bulan';
}

function HexBody({
  hex,
  candidates,
  onClose,
  onSelectCandidate
}: {
  hex: Hex;
  candidates: ScoredCandidate[];
  onClose: () => void;
  onSelectCandidate: (candidate: ScoredCandidate) => void;
}) {
  const { data } = useSpark();
  const growth = hex.ev - hex.prevEv;
  const growthPct = Math.round((growth / Math.max(1, hex.prevEv)) * 100);
  const topPct = Math.max(1, Math.round((hex.rank / hex.of) * 100));
  const [station] = byDistance(data.stations, hex);
  const [candidate] = byDistance(candidates, hex);
  const evNearby = evWithin10Min(data, hex) ?? hex.ev;

  return (
    <>
      <CardHeader
        title={`Area sekitar ${hex.area}`}
        subtitle={`Grid 500 m · peringkat ${hex.rank} dari ${hex.of} area`}
        onClose={onClose}
      />
      <div className='flex items-center gap-2.5'>
        <p className='flex items-end gap-1'>
          <AnimatedNumber
            value={hex.ev}
            className='text-brand-blue-700 text-[30px] leading-9 font-bold tracking-[-0.02em]'
          />
          <span className='text-text-muted text-sm leading-5'>mobil listrik</span>
        </p>
        <span
          className={cn(
            'ml-auto inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs leading-4 font-semibold whitespace-nowrap tabular-nums',
            growth > 0
              ? 'bg-status-ok-bg text-status-ok-text'
              : 'bg-rec-explore-bg text-rec-explore-text'
          )}
        >
          {growth === 0 ? 'Tetap' : `${growth > 0 ? '▲' : '▼'} ${Math.abs(growthPct)}%`}
          <span className='font-normal'>vs {data.prevMonth}</span>
        </span>
      </div>
      <div className='flex flex-col gap-1.5'>
        <div className='flex gap-0.5' aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-opacity duration-200',
                n <= hex.level ? 'opacity-100' : 'opacity-25'
              )}
              style={{ background: `var(--demand-${Math.max(n, 2)})` }}
            />
          ))}
        </div>
        <p className='text-text-secondary text-xs leading-4'>
          {DEMAND_LABEL[hex.level]} · termasuk {topPct}% area teratas
        </p>
      </div>
      <ul className='flex flex-col gap-2'>
        <Reason icon={<Icons.car />}>
          {formatNumber(evNearby)} mobil listrik dalam 10 menit berkendara
        </Reason>
        {station && (
          <Reason icon={<Icons.plug />}>
            SPKLU terdekat {km(station.km)} ({station.item.name},{' '}
            {UTILIZATION_LABEL[station.item.utilization].toLowerCase()})
          </Reason>
        )}
        {candidate && (
          <Reason icon={<Icons.pinPlus />}>
            Kandidat terdekat: {candidate.item.name} ({km(candidate.km)}, skor{' '}
            {candidate.item.score})
          </Reason>
        )}
      </ul>
      {station && (
        <p className='bg-brand-blue-50 text-brand-blue-700 rounded-[10px] px-2.5 py-2 text-xs leading-4 font-semibold'>
          {hexAdvice(hex, station.km)}
        </p>
      )}
      {candidate && (
        <div className={ACTIONS}>
          <Button
            type='button'
            className={PRIMARY}
            onClick={() => onSelectCandidate(candidate.item)}
          >
            Kandidat terdekat
            <Icons.arrowRight />
          </Button>
          <Link
            href={`/dashboard/simulasi?kandidat=${candidate.item.id}`}
            className={cn(buttonVariants({ variant: 'outline' }), OUTLINE)}
          >
            Simulasikan
            <Icons.pinPlus />
          </Link>
        </div>
      )}
    </>
  );
}
