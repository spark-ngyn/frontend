'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { INVEST_KEYS, INVEST_LABELS, MARKET_KEYS, MARKET_LABELS } from '../lib/scoring';
import { useSpark } from '../store';

interface GroupProps<K extends string> {
  title: string;
  icon: React.ReactNode;
  iconClass: string;
  tone: 'blue' | 'teal';
  keys: K[];
  labels: Record<K, string>;
  values: Record<K, number>;
  onChange: (key: K, value: number) => void;
}

function WeightGroup<K extends string>({
  title,
  icon,
  iconClass,
  tone,
  keys,
  labels,
  values,
  onChange
}: GroupProps<K>) {
  const total = keys.reduce((s, k) => s + values[k], 0);
  const off = total !== 100;
  return (
    <section aria-label={title} className='flex min-w-0 flex-1 flex-col gap-3.5'>
      <div className='flex w-full items-center gap-2'>
        <span className={cn('rounded-lg p-1.5', iconClass)}>{icon}</span>
        <h3 className='text-text-primary flex-1 text-sm leading-5 font-semibold'>{title}</h3>
        <span
          className={cn(
            'text-xs leading-4 font-semibold tabular-nums',
            off ? 'text-status-warn-text' : 'text-text-muted'
          )}
        >
          {total}%
        </span>
      </div>
      {keys.map((k) => {
        const id = `bobot-${k}`;
        return (
          <div key={k} className='flex flex-col gap-2'>
            <div className='text-text-primary flex items-start text-sm leading-5'>
              <span id={id} className='flex-1'>
                {labels[k]}
              </span>
              <span className='font-semibold tabular-nums'>{values[k]}%</span>
            </div>
            <Slider
              aria-labelledby={id}
              value={[values[k]]}
              min={0}
              max={100}
              step={5}
              onValueChange={(v) => onChange(k, Array.isArray(v) ? v[0] : v)}
              className={cn(
                '[&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-bg-ground',
                tone === 'teal' &&
                  '[&_[data-slot=slider-range]]:bg-brand-teal-600 [&_[data-slot=slider-thumb]]:border-brand-teal-600'
              )}
            />
          </div>
        );
      })}
      {off && (
        <p
          role='status'
          className='bg-status-warn-bg text-status-warn-text flex items-start gap-1.5 rounded-lg px-2.5 py-2 text-xs leading-4'
        >
          <Icons.warning className='mt-px size-3.5 shrink-0' />
          Total {total}%, belum 100%. Skor tetap dihitung dengan bobot yang dinormalkan.
        </p>
      )}
    </section>
  );
}

interface WeightsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Drawer "Atur bobot": the same weights every SPARK screen ranks with. */
export function WeightsSheet({ open, onOpenChange }: WeightsSheetProps) {
  const { weights, setMarketWeight, setInvestWeight, resetWeights, isDefaultWeights } = useSpark();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        data-live-preview
        className='gap-0 duration-300 data-[side=right]:w-full ease-(--ease-drawer) data-[side=right]:sm:max-w-[560px]'
      >
        <SheetHeader className='border-border-default gap-1 border-b px-5 pt-5 pb-4'>
          <SheetTitle className='text-text-primary text-base leading-[22px] font-bold'>
            Bobot penilaian
          </SheetTitle>
          <SheetDescription className='text-text-muted pr-8 text-xs leading-4'>
            Geser untuk menyesuaikan prioritas. Peringkat di halaman langsung ikut berubah.
          </SheetDescription>
        </SheetHeader>
        <div className='flex-1 overflow-y-auto px-5 py-5'>
          <div className='flex flex-col gap-8 sm:flex-row sm:gap-6'>
            <WeightGroup
              title='Daya tarik pasar'
              icon={<Icons.car className='size-4' />}
              iconClass='bg-brand-blue-50 text-brand-blue-600'
              tone='blue'
              keys={MARKET_KEYS}
              labels={MARKET_LABELS}
              values={weights.market}
              onChange={setMarketWeight}
            />
            <WeightGroup
              title='Kesiapan investasi'
              icon={<Icons.wallet className='size-4' />}
              iconClass='bg-brand-teal-100 text-brand-teal-600'
              tone='teal'
              keys={INVEST_KEYS}
              labels={INVEST_LABELS}
              values={weights.invest}
              onChange={setInvestWeight}
            />
          </div>
          <p className='bg-bg-subtle text-text-secondary mt-6 flex items-start gap-2 rounded-[10px] px-3 py-2.5 text-xs leading-4'>
            <Icons.info className='size-4 shrink-0' />
            Tiap indikator dinilai 1–5, lalu dikalikan bobotnya. Lokasi dengan jaringan belum siap
            tetap diberi skor, karena biaya perluasan jaringan bisa dihitung.
          </p>
        </div>
        <SheetFooter className='border-border-default flex-row justify-between border-t px-5 py-4'>
          <Button
            variant='ghost'
            className='text-brand-blue-700 h-9 px-3.5 text-sm font-semibold'
            disabled={isDefaultWeights}
            onClick={resetWeights}
          >
            <Icons.undo data-icon='inline-start' />
            Kembalikan standar
          </Button>
          <Button className='h-9 px-3.5 text-sm font-semibold' onClick={() => onOpenChange(false)}>
            Selesai
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
