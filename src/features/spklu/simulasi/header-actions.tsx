'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSimulasi } from './simulasi-context';

/** "Mulai ulang" + "Simpan skenario" for the page header. */
export function SimulasiHeaderActions() {
  const { reset, save, isSaved } = useSimulasi();
  return (
    <>
      <Button
        type='button'
        variant='outline'
        onClick={reset}
        className='border-border-strong bg-card text-text-primary h-9 rounded-lg px-3.5 text-sm font-semibold'
      >
        <Icons.refresh data-icon='inline-start' />
        Mulai ulang
      </Button>
      <Button
        type='button'
        onClick={save}
        aria-disabled={isSaved}
        className={cn(
          'h-9 min-w-[163px] rounded-lg px-3.5 text-sm font-semibold transition-colors duration-200',
          isSaved && 'bg-status-ok-bg text-status-ok-text hover:bg-status-ok-bg border-status-ok/30'
        )}
      >
        <span
          key={isSaved ? 'saved' : 'idle'}
          className='animate-in fade-in-0 zoom-in-95 inline-flex items-center gap-1.5 duration-200'
        >
          {isSaved ? 'Tersimpan' : 'Simpan skenario'}
          {isSaved ? <Icons.checks /> : <Icons.check />}
        </span>
      </Button>
    </>
  );
}
