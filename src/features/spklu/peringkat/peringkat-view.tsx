'use client';

import PageContainer from '@/components/layout/page-container';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { downloadText } from '../lib/download';
import { shortUnit } from '../lib/region';
import { useSpark } from '../store';
import { CandidateList } from './candidate-list';
import { describeRanking, rankingCsv } from './lib';
import { TopPicks } from './top-picks';
import { WeightsSheet } from './weights-sheet';

/** 03 · Peringkat Lokasi. Client-rendered so the header counts follow the live weights. */
export function PeringkatView() {
  const { ranked, isDefaultWeights, data, area } = useSpark();
  const [weightsOpen, setWeightsOpen] = useState(false);

  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const unit = area.unit.toLowerCase().replace(/\s+/g, '-');
    downloadText(`peringkat-lokasi-spklu-${unit}-${stamp}.csv`, rankingCsv(ranked));
    toast.success('Peringkat diunduh', {
      description: `${ranked.length} kandidat · data per ${data.dataDate}${isDefaultWeights ? '' : ' · bobot khusus'}`
    });
  };

  const actions = (
    <>
      <Button
        variant='outline'
        className='border-border-strong bg-card h-9 px-3.5 text-sm font-semibold'
        onClick={() => setWeightsOpen(true)}
      >
        Atur bobot
        {!isDefaultWeights && (
          <>
            <span aria-hidden className='bg-brand-blue-600 size-1.5 rounded-full' />
            <span className='sr-only'>(bobot diubah)</span>
          </>
        )}
        <Icons.sliders data-icon='inline-end' />
      </Button>
      <Button
        variant='outline'
        className='border-border-strong bg-card h-9 px-3.5 text-sm font-semibold'
        onClick={exportCsv}
      >
        Unduh Excel
        <Icons.download data-icon='inline-end' />
      </Button>
      <Link
        href='/dashboard/peta'
        className={cn(buttonVariants(), 'h-9 px-3.5 text-sm font-semibold')}
      >
        Lihat di peta
        <Icons.map data-icon='inline-end' />
      </Link>
    </>
  );

  return (
    <PageContainer
      pageTitle={`Peringkat lokasi kandidat · ${shortUnit(area)}`}
      pageDescription={describeRanking(ranked)}
      pageHeaderAction={actions}
    >
      <div className='flex flex-col gap-5'>
        <TopPicks ranked={ranked} />
        <CandidateList ranked={ranked} />
      </div>
      <WeightsSheet open={weightsOpen} onOpenChange={setWeightsOpen} />
    </PageContainer>
  );
}
