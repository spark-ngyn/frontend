'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useSpark } from '../store';
import type { Feeder } from '../types';
import { buildCsv, feedersByLoad } from './lib';

function download(FEEDERS_BY_LOAD: Feeder[], unit: string) {
  const FILE_NAME = `beban-penyulang-${unit.toLowerCase().replace(/\s+/g, '-')}.csv`;
  // BOM so Excel opens the UTF-8 names (en dash, ±) correctly
  const blob = new Blob(['\uFEFF', buildCsv(FEEDERS_BY_LOAD)], {
    type: 'text/csv;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = FILE_NAME;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  toast.success('Data beban diunduh', {
    description: `${FILE_NAME} · ${FEEDERS_BY_LOAD.length} penyulang, beban per jam`
  });
}

/** "Unduh data beban": CSV of every feeder plus its 24 hourly loads. */
export function DownloadLoadButton() {
  const { area } = useSpark();
  return (
    <Button
      type='button'
      variant='outline'
      onClick={() => download(feedersByLoad(area.id), area.unit)}
      className='border-border-strong text-text-primary bg-card h-9 gap-2 rounded-[10px] px-3.5 font-semibold'
    >
      <Icons.download />
      Unduh data beban
    </Button>
  );
}
