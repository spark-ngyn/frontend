'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface InfoBannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * "Cara membaca halaman ini". Dismissing collapses it (so the page below slides up instead of
 * jumping); a small "Cara membaca" link takes its place to bring it back.
 */
export function InfoBanner({ open, onOpenChange }: InfoBannerProps) {
  const reduce = useReducedMotion();
  const collapse = reduce
    ? { opacity: 0 }
    : { opacity: 0, height: 0, marginBottom: 0, transition: { duration: 0.2, ease: EASE_OUT } };

  return (
    <AnimatePresence initial={false} mode='wait'>
      {open ? (
        <motion.div
          key='banner'
          initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
          exit={collapse}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className='overflow-hidden'
        >
          <div
            role='note'
            className='bg-brand-blue-50 flex items-center gap-3 rounded-xl px-4 py-3'
          >
            <span className='bg-card text-brand-blue-600 flex size-[30px] shrink-0 items-center justify-center rounded-full'>
              <Icons.info className='size-[18px]' />
            </span>
            <div className='min-w-0 flex-1'>
              <p className='text-brand-blue-700 text-sm leading-5 font-semibold'>
                Cara membaca halaman ini
              </p>
              <p className='text-text-primary mt-0.5 text-xs leading-4'>
                Penyulang adalah jalur kabel listrik dari gardu induk ke kawasan, mirip pipa air.
                Bar menunjukkan seberapa penuh pipanya. Di atas 80% kami anggap penuh, jadi SPKLU
                baru perlu jaringan tambahan. Angka beban masih perkiraan, bukan hasil ukur meter.
              </p>
            </div>
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              aria-label='Tutup penjelasan'
              onClick={() => onOpenChange(false)}
              className='text-text-secondary hover:bg-brand-blue-100 shrink-0'
            >
              <Icons.close />
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key='link'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className='mb-3 flex justify-end'
        >
          <Button
            type='button'
            variant='link'
            size='xs'
            onClick={() => onOpenChange(true)}
            className='text-brand-blue-600 h-6 gap-1 px-0 font-semibold'
          >
            <Icons.info />
            Cara membaca
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
