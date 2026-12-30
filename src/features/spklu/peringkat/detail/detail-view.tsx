'use client';

import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { RecBadge } from '../../components/badges';
import { getCandidate } from '../../lib/dataset';
import { useSpark } from '../../store';
import { GridReadiness, Reach } from './grid-reach';
import { Payback } from './payback';
import { ScoreBreakdown } from './score-breakdown';
import { StationPlan } from './station-plan';
import { SummaryCard } from './summary-card';

/** 04 · Detail Lokasi & Balik Modal. Reads the live ranking so rank and scores follow the weights. */
export function DetailView({ id }: { id: string }) {
  const { data, ranked, weights, area, openArea } = useSpark();
  // Opened from another area (search, Ringkasan): switch the header to the candidate's UP3
  const region = getCandidate(data, id)?.region;
  useEffect(() => {
    if (region && region !== area.id) openArea(region);
  }, [region, area.id, openArea]);
  const candidate = ranked.find((c) => c.id === id);
  // The route already 404s unknown ids; this only guards a stale client state.
  if (!candidate) return null;

  const printSummary = () => {
    toast.success('Ringkasan siap dicetak', {
      description: `Pilih "Simpan sebagai PDF" untuk menyimpan ${candidate.name}.`
    });
    setTimeout(() => window.print(), 300);
  };

  return (
    // Custom header: the design puts the recommendation badge and rank inline with the title,
    // which PageContainer's string props cannot express.
    <PageContainer>
      <div className='flex flex-col gap-5'>
        <Link
          href='/dashboard/peringkat'
          className='text-text-secondary hover:text-text-primary focus-visible:ring-ring/50 inline-flex w-fit items-center gap-1.5 rounded text-xs leading-4 font-semibold transition-colors duration-150 outline-none focus-visible:ring-3'
        >
          <Icons.arrowLeft className='size-4' />
          Kembali ke peringkat lokasi
        </Link>

        <header className='flex flex-wrap items-end justify-between gap-x-4 gap-y-3'>
          <div className='min-w-0'>
            <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1.5'>
              <h1 className='text-text-primary text-2xl leading-8 font-bold tracking-[-0.01em]'>
                {candidate.existing ? candidate.name : `Kawasan ${candidate.name}`}
              </h1>
              <RecBadge value={candidate.recommendation} />
              <span className='border-border-default text-text-secondary rounded-md border px-2 py-1 text-xs leading-4 tabular-nums'>
                Peringkat #{candidate.rank} dari {ranked.length}
              </span>
            </div>
            <p className='text-text-secondary mt-1.5 text-sm leading-5'>
              {candidate.address} · {candidate.coords}
            </p>
          </div>
          <div className='flex flex-wrap gap-2 print:hidden'>
            <Link
              href={`/dashboard/simulasi?kandidat=${candidate.id}`}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'border-border-strong bg-card h-9 px-3.5 text-sm font-semibold'
              )}
            >
              Simulasikan di peta
              <Icons.pinPlus data-icon='inline-end' />
            </Link>
            <Button className='h-9 px-3.5 text-sm font-semibold' onClick={printSummary}>
              Unduh ringkasan PDF
              <Icons.download data-icon='inline-end' />
            </Button>
          </div>
        </header>

        <div className='grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]'>
          <SummaryCard candidate={candidate} />
          <ScoreBreakdown candidate={candidate} weights={weights} />
        </div>
        <div className='grid gap-4 lg:grid-cols-[minmax(0,520fr)_minmax(0,592fr)]'>
          <StationPlan candidate={candidate} />
          <Payback candidate={candidate} />
        </div>
        <div className='grid gap-4 lg:grid-cols-2 lg:items-start'>
          <GridReadiness candidate={candidate} />
          <Reach candidate={candidate} />
        </div>
      </div>
    </PageContainer>
  );
}
