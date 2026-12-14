'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { LoadingButton } from '@/components/ui/loading-button';
import { formatNumber } from '../lib/format';
import { PERIODS } from './data';
import { useRingkasanPeriod } from './period-context';

const triggerClass =
  'group bg-card border-border-strong text-text-primary inline-flex h-9.5 items-center gap-2 rounded-lg border px-3 text-sm leading-5 font-semibold outline-none transition-colors duration-150 hover:bg-bg-subtle focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-bg-subtle';

/** Period picker + "Unduh laporan" for the page header. */
export function RingkasanHeaderActions() {
  const { period, setPeriodId, summary } = useRingkasanPeriod();
  const [downloading, setDownloading] = useState(false);

  const download = () => {
    setDownloading(true);
    const job = new Promise<string>((resolve) => {
      setTimeout(() => {
        const rows = [
          ['Indikator', period.label],
          ['SPKLU beroperasi (unit)', summary.units],
          ['Lokasi', summary.locations],
          ['Energi terjual (juta kWh)', formatNumber(summary.energyMillion, 2)],
          ['Nilai transaksi (Rp miliar)', formatNumber(summary.transactionBillion, 1)],
          ['Rata-rata keterpakaian (%)', formatNumber(summary.utilizationPct, 1)],
          ['Mobil listrik (estimasi)', summary.evRegistered],
          ...summary.months.map((m) => [`Energi ${m.month} 2026 (ribu kWh)`, m.current])
        ];
        const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(';')).join('\n');
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const name = `ringkasan-spklu-jawa-${period.id}-2026.csv`;
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        link.click();
        URL.revokeObjectURL(url);
        resolve(name);
      }, 900);
    });
    toast.promise(job, {
      loading: `Menyiapkan laporan ${period.label}…`,
      success: (name) => `Laporan diunduh: ${name}`,
      error: 'Laporan gagal dibuat'
    });
    void job.finally(() => setDownloading(false));
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={triggerClass}
          aria-label={`Periode laporan: ${period.label}`}
        >
          <Icons.calendar className='text-text-secondary size-4' />
          <span className='tabular-nums'>{period.label}</span>
          <Icons.chevronDown className='text-text-secondary size-4 transition-transform duration-200 ease-(--ease-out) group-aria-expanded:rotate-180' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-48'>
          <DropdownMenuGroup>
            <DropdownMenuLabel className='text-text-muted'>Periode laporan</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={period.id}
              onValueChange={(id) => setPeriodId(String(id))}
            >
              {PERIODS.map((p) => (
                <DropdownMenuRadioItem key={p.id} value={p.id}>
                  {p.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <LoadingButton
        variant='outline'
        loading={downloading}
        loadingLabel='Menyiapkan laporan…'
        onClick={download}
        className='border-border-strong bg-card text-text-primary h-9 gap-2 px-3.5 font-semibold'
      >
        Unduh laporan
        <Icons.download className='size-4' />
      </LoadingButton>
    </>
  );
}
