'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { feedersIn } from '../lib/dataset';
import { downloadText } from '../lib/download';
import { useSpark } from '../store';
import { buildCsv, byLoad } from './lib';

/** "Unduh data beban": CSV of every feeder plus its 24 hourly loads. */
export function DownloadLoadButton() {
  const { area, data } = useSpark();
  const download = () => {
    const feeders = byLoad(feedersIn(data, area.id));
    const name = `beban-penyulang-${area.unit.toLowerCase().replace(/\s+/g, '-')}.csv`;
    downloadText(name, buildCsv(feeders));
    toast.success('Data beban diunduh', {
      description: `${name} · ${feeders.length} penyulang, beban per jam`
    });
  };
  return (
    <Button
      type='button'
      variant='outline'
      onClick={download}
      className='border-border-strong text-text-primary bg-card h-9 gap-2 rounded-[10px] px-3.5 font-semibold'
    >
      <Icons.download />
      Unduh data beban
    </Button>
  );
}
