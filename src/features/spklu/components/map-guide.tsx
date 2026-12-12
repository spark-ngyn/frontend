'use client';

import { useEffect, useId, useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface MapGuideItem {
  icon: keyof typeof Icons;
  text: string;
}

export interface MapGuide {
  /** Remembers per map that the guide was read, so it only opens by itself once. */
  id: string;
  items: MapGuideItem[];
}

/** How to move around any map; listed after the map's own tips. */
const BASICS: MapGuideItem[] = [
  { icon: 'move', text: 'Tahan dan seret peta untuk menggeser.' },
  { icon: 'zoomIn', text: 'Perbesar dengan tombol + / −, atau Ctrl + scroll.' }
];

const storageKey = (id: string) => `spark-panduan-peta:${id}`;

/**
 * "Cara memakai peta": a help button above the map controls and a small card listing what
 * can be clicked, dragged or removed on this map. Opens by itself on the first visit.
 */
export function MapGuideButton({ guide }: { guide: MapGuide }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    try {
      if (!localStorage.getItem(storageKey(guide.id))) {
        const t = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(t);
      }
    } catch {
      // Storage blocked: just never auto-open
    }
  }, [guide.id]);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(storageKey(guide.id), '1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // No positioning on the wrapper: the card anchors to the whole control column, so it rises
  // from the column's bottom edge and stays inside the map however tall the column is.
  return (
    <div>
      <Button
        type='button'
        variant='outline'
        size='icon-lg'
        aria-label='Cara memakai peta'
        aria-expanded={open}
        title='Cara memakai peta'
        onClick={() => (open ? close() : setOpen(true))}
        className={cn(
          'bg-card size-10 rounded-[10px] shadow-sm [&_svg:not([class*=size-])]:size-[18px]',
          open
            ? 'border-brand-blue-500 text-brand-blue-600'
            : 'border-border-default text-text-primary'
        )}
      >
        <Icons.help />
      </Button>

      <div
        role='dialog'
        aria-labelledby={titleId}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          'bg-card border-border-default absolute right-[calc(100%+8px)] bottom-0 flex w-[280px] origin-bottom-right flex-col gap-3 rounded-xl border p-4 shadow-lg transition-[opacity,scale] duration-200 ease-(--ease-out) motion-reduce:transition-opacity',
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-[0.97] opacity-0 duration-150'
        )}
      >
        <p id={titleId} className='text-text-primary text-sm leading-5 font-semibold'>
          Cara memakai peta ini
        </p>
        <ul className='flex flex-col gap-2.5'>
          {[...guide.items, ...BASICS].map((item) => {
            const Icon = Icons[item.icon];
            return (
              <li key={item.text} className='flex items-start gap-2.5'>
                <span className='bg-brand-blue-50 text-brand-blue-600 inline-flex size-6 shrink-0 items-center justify-center rounded-md'>
                  <Icon className='size-3.5' />
                </span>
                <span className='text-text-secondary text-[13px] leading-[18px]'>{item.text}</span>
              </li>
            );
          })}
        </ul>
        <Button
          type='button'
          size='sm'
          onClick={close}
          className='bg-brand-blue-600 hover:bg-brand-blue-700 self-end text-white'
        >
          Mengerti
        </Button>
      </div>
    </div>
  );
}
