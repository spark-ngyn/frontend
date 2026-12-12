'use client';

import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePeta } from './peta-context';

const BUTTON = 'h-9 gap-2 rounded-lg px-3.5 text-sm font-semibold';
const OUTLINE = 'border-border-strong bg-card text-text-primary';
/** On/off header actions: shadcn Toggle, outlined like the buttons, blue while on. */
const TOGGLE = cn(
  BUTTON,
  OUTLINE,
  'hover:bg-bg-subtle hover:text-text-primary transition-[background-color,border-color,color] duration-150 ease-(--ease-out) aria-pressed:border-brand-blue-600 aria-pressed:bg-brand-blue-50 aria-pressed:text-brand-blue-700 aria-pressed:hover:bg-brand-blue-100'
);

/** Header actions: focus mode, last-month comparison, ranking. */
export function PetaActions() {
  const { compare, setCompare, focusMode, setFocusMode } = usePeta();

  return (
    <>
      <Toggle
        variant='outline'
        size='lg'
        className={TOGGLE}
        pressed={focusMode}
        onPressedChange={setFocusMode}
      >
        {focusMode ? 'Keluar mode fokus' : 'Mode fokus'}
        {focusMode ? <Icons.close /> : <Icons.maximize />}
      </Toggle>
      <Toggle
        variant='outline'
        size='lg'
        className={TOGGLE}
        pressed={compare}
        onPressedChange={setCompare}
      >
        Bandingkan bulan lalu
        <Icons.calendar />
      </Toggle>
      <Link
        href='/dashboard/peringkat'
        className={cn(
          buttonVariants(),
          BUTTON,
          'bg-brand-blue-600 hover:bg-brand-blue-700 text-white'
        )}
      >
        Lihat peringkat
        <Icons.arrowRight />
      </Link>
    </>
  );
}
