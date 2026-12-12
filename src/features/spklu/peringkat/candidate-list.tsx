'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { useState } from 'react';
import { AnimatedNumber } from '../components/animated-number';
import { GridBadge, REC_META, RecBadge } from '../components/badges';
import { Meter } from '../components/meter';
import { formatNumber } from '../lib/format';
import type { Recommendation, ScoredCandidate } from '../types';
import { COLLAPSED_ROWS, REC_ORDER, countByRec, detailHref, paybackTone, subtitle } from './lib';
import { OpportunityMatrix } from './opportunity-matrix';

const ALL = 'semua';
const recParser = parseAsStringLiteral(REC_ORDER).withOptions({ shallow: true });

// # · Lokasi · Skor · Jaringan · Balik modal · Rekomendasi · chevron (Figma column widths)
const COLS =
  'grid grid-cols-[28px_minmax(0,1fr)_auto_18px] md:grid-cols-[36px_minmax(0,1fr)_150px_118px_18px] lg:grid-cols-[36px_minmax(0,1fr)_150px_170px_96px_118px_18px] items-center gap-x-3 lg:gap-x-0';

const EASE_MOVE = [0.77, 0, 0.175, 1] as const;

function FilterChips({
  value,
  counts,
  total,
  onChange
}: {
  value: Recommendation | null;
  counts: Record<Recommendation, number>;
  total: number;
  onChange: (v: Recommendation | null) => void;
}) {
  const items = [
    { key: ALL, label: 'Semua', count: total },
    ...REC_ORDER.map((r) => ({ key: r, label: REC_META[r].label, count: counts[r] }))
  ];
  return (
    <ToggleGroup
      aria-label='Saring rekomendasi'
      variant='outline'
      size='sm'
      spacing={1.5}
      value={[value ?? ALL]}
      onValueChange={(v) => v[0] && onChange(v[0] === ALL ? null : (v[0] as Recommendation))}
      className='flex-wrap'
    >
      {items.map((item) => (
        <ToggleGroupItem
          key={item.key}
          value={item.key}
          className='border-border-default text-text-secondary hover:text-text-primary data-pressed:border-primary data-pressed:bg-primary/10 data-pressed:text-primary gap-1.5 rounded-full px-3 text-xs transition-colors duration-150 ease-(--ease-out)'
        >
          <span className='font-semibold'>{item.label}</span>
          <span className='text-text-muted tabular-nums group-data-pressed/toggle:text-primary/75'>
            {item.count}
          </span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Row({ c, highlight }: { c: ScoredCandidate; highlight: boolean }) {
  return (
    <Link
      href={detailHref(c.id)}
      aria-label={`Peringkat ${c.rank}: ${c.name}, skor ${c.score}, ${REC_META[c.recommendation].label}`}
      className={cn(
        COLS,
        'group focus-visible:ring-ring rounded-lg p-3 transition-colors duration-150 ease-(--ease-out) outline-none focus-visible:ring-2 focus-visible:ring-inset',
        highlight ? 'bg-brand-blue-50' : 'hover:bg-bg-subtle'
      )}
    >
      <span className='text-text-muted text-sm leading-5 font-semibold tabular-nums'>{c.rank}</span>
      <span className='min-w-0 pr-4'>
        <span className='text-text-primary block truncate text-sm leading-5 font-semibold'>
          {c.name}
        </span>
        <span className='text-text-muted mt-0.5 block truncate text-xs leading-4'>
          {subtitle(c)}
        </span>
      </span>
      <span className='flex items-center gap-2.5'>
        <AnimatedNumber
          value={c.score}
          className='text-text-primary w-[26px] text-xl leading-[26px] font-bold tracking-[-0.01em]'
        />
        <Meter
          value={c.score}
          label={`Skor ${c.score}`}
          className='bg-bg-ground hidden w-[84px] rounded-[3px] md:block'
          fillClassName={cn('rounded-[3px]', REC_META[c.recommendation].fill)}
        />
      </span>
      <span className='hidden lg:block'>
        <GridBadge value={c.grid} />
      </span>
      <span
        className={cn(
          'hidden text-sm leading-5 font-semibold tabular-nums lg:block',
          paybackTone(c.paybackYears)
        )}
      >
        {formatNumber(c.paybackYears, 1)} th
      </span>
      <span className='hidden md:block'>
        <RecBadge value={c.recommendation} />
      </span>
      <Icons.chevronRight className='text-text-muted size-[18px] transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5' />
    </Link>
  );
}

/** Daftar kandidat: ranked table or opportunity matrix, filtered by recommendation. */
export function CandidateList({ ranked }: { ranked: ScoredCandidate[] }) {
  const reduce = useReducedMotion();
  const [rec, setRec] = useQueryState('rek', recParser);
  const [view, setView] = useState<'daftar' | 'matriks'>('daftar');
  const [expanded, setExpanded] = useState(false);

  const counts = countByRec(ranked);
  const filtered = rec ? ranked.filter((c) => c.recommendation === rec) : ranked;
  const visible = expanded ? filtered : filtered.slice(0, COLLAPSED_ROWS);
  const canExpand = filtered.length > COLLAPSED_ROWS;

  return (
    <section
      aria-labelledby='daftar-kandidat-title'
      className='bg-card border-border-default rounded-2xl border p-5'
    >
      <Tabs
        value={view}
        onValueChange={(v) => setView(v as 'daftar' | 'matriks')}
        className='gap-4'
      >
        <header className='flex flex-wrap items-center gap-3'>
          <div className='min-w-0 flex-1 basis-60'>
            <h2
              id='daftar-kandidat-title'
              className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.005em]'
            >
              {view === 'daftar' ? 'Daftar kandidat' : 'Matriks peluang'}
            </h2>
            <p className='text-text-muted mt-0.5 text-xs leading-4'>
              {view === 'daftar'
                ? 'Diurutkan dari skor tertinggi · klik baris untuk melihat detail'
                : 'Posisi tiap kandidat menurut dua kelompok skor'}
            </p>
          </div>
          <TabsList className='bg-bg-ground h-[34px] rounded-[10px]'>
            <TabsTrigger value='daftar' className='rounded-lg px-3.5 text-xs'>
              <Icons.table />
              Daftar
            </TabsTrigger>
            <TabsTrigger value='matriks' className='rounded-lg px-3.5 text-xs'>
              <Icons.matrix />
              Matriks
            </TabsTrigger>
          </TabsList>
          <FilterChips value={rec} counts={counts} total={ranked.length} onChange={setRec} />
        </header>

        <TabsContent value='daftar' className='flex flex-col gap-4'>
          <div className='flex flex-col'>
            <div
              aria-hidden
              className={cn(
                COLS,
                'bg-bg-subtle text-text-muted rounded-lg px-3 py-2.5 text-xs leading-4 font-semibold'
              )}
            >
              <span>#</span>
              <span>Lokasi</span>
              <span>Skor total</span>
              <span className='hidden lg:block'>Kesiapan jaringan</span>
              <span className='hidden lg:block'>Balik modal*</span>
              <span className='hidden md:block'>Rekomendasi</span>
              <span />
            </div>
            <ul aria-label='Kandidat' className='flex flex-col'>
              <AnimatePresence initial={false}>
                {visible.map((c, i) => (
                  <motion.li
                    key={c.id}
                    layout={reduce ? false : 'position'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ layout: { duration: 0.4, ease: EASE_MOVE }, duration: 0.2 }}
                    className={cn(i > 0 && 'border-border-default border-t')}
                  >
                    <Row c={c} highlight={c.rank === 1} />
                  </motion.li>
                ))}
              </AnimatePresence>
              {visible.length === 0 && (
                <li className='text-text-muted px-3 py-10 text-center text-sm'>
                  Belum ada kandidat di kategori ini dengan bobot sekarang.
                </li>
              )}
            </ul>
          </div>
          <footer className='flex flex-wrap items-center gap-2'>
            <p className='text-text-muted flex-1 text-xs leading-4'>
              *Balik modal skenario moderat. Menampilkan {visible.length} dari {filtered.length}{' '}
              kandidat.
            </p>
            {canExpand && (
              <Button
                variant='ghost'
                className='text-brand-blue-700 h-9 px-3.5 text-sm font-semibold'
                aria-expanded={expanded}
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? 'Tampilkan lebih sedikit' : 'Tampilkan semua'}
                <Icons.chevronDown
                  data-icon='inline-end'
                  className={cn(
                    'transition-transform duration-200 ease-(--ease-out)',
                    expanded && 'rotate-180'
                  )}
                />
              </Button>
            )}
          </footer>
        </TabsContent>

        <TabsContent value='matriks'>
          <OpportunityMatrix ranked={ranked} filter={rec} />
        </TabsContent>
      </Tabs>
    </section>
  );
}
