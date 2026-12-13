import type { Metadata } from 'next';
import Image from 'next/image';
import { Icons } from '@/components/icons';
import { LoginForm } from '@/features/auth/components/login-form';
import { cn } from '@/lib/utils';
import photo from '../../../public/login/spklu-center.webp';

export const metadata: Metadata = {
  title: 'Masuk',
  robots: { index: false, follow: false }
};

// The login page is public, so it says what the tool does, never internal figures
const HIGHLIGHTS = [
  { value: 'Peta 500 m', label: 'permintaan per area' },
  { value: 'Skor 0–100', label: 'untuk tiap lokasi' },
  { value: 'Cek jaringan', label: 'sebelum membangun' }
];

// Figma "03 · Login": Desktop 1440 × 900 (photo full-bleed, card on the right) and
// HP 390 × 844 (photo on top, form in a sheet that slides over it).
export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className='group/login bg-brand-blue-700 relative isolate flex min-h-dvh flex-col overflow-x-hidden lg:overflow-hidden'>
      {/* ---------- photo + gradients ---------- */}
      <div aria-hidden className='absolute inset-x-0 top-0 -z-10 h-[380px] lg:inset-0 lg:h-auto'>
        <Image
          src={photo}
          alt=''
          fill
          priority
          placeholder='blur'
          sizes='100vw'
          className='object-cover object-[7%_center] lg:object-center'
        />
        {/* HP: darken the status bar and fade into the sheet behind the logo */}
        <div className='from-brand-blue-700/70 to-brand-blue-700/0 absolute inset-x-0 top-0 h-[70px] bg-gradient-to-b lg:hidden' />
        <div className='from-brand-blue-700/0 via-brand-blue-700/85 to-brand-blue-700/90 absolute inset-x-0 top-[200px] h-[150px] bg-gradient-to-b via-75% lg:hidden' />
        {/* Desktop: blue toward the card (right), the message (bottom) and the logo (top) */}
        <div className='to-brand-blue-700 via-brand-blue-700/88 from-brand-blue-700/0 absolute inset-0 hidden bg-gradient-to-r from-50% via-64% lg:block' />
        <div className='from-brand-blue-700/0 via-brand-blue-700/82 to-brand-blue-700/98 absolute inset-0 hidden bg-gradient-to-b from-50% via-72% lg:block' />
        <div className='from-brand-blue-700/75 to-brand-blue-700/0 absolute inset-x-0 top-0 hidden h-[190px] bg-gradient-to-b lg:block' />
      </div>

      {/* ---------- top bar ---------- */}
      {/* HP: with an error message the sheet rises 22 px so Masuk stays on screen (Figma "salah sandi") */}
      <header className='flex h-[320px] shrink-0 items-end px-4 pb-10 max-lg:group-has-[[role=alert]]/login:h-[298px] lg:absolute lg:inset-x-0 lg:top-0 lg:h-auto lg:items-start lg:justify-between lg:px-12 lg:pt-7 lg:pb-0'>
        <Brand />
        <p className='bg-chip-dark text-text-on-dark hidden items-center gap-2 rounded-full border border-white/15 px-3 py-[7px] text-xs leading-4 font-semibold shadow-[0_6px_16px_rgb(0_0_0/0.3)] backdrop-blur-[4px] lg:mt-4 lg:flex'>
          <span aria-hidden className='bg-status-ok size-2 rounded-full' />
          Data per 30 Nov 2026
        </p>
      </header>

      {/* ---------- content ---------- */}
      <div className='flex flex-1 flex-col lg:min-h-dvh lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-[120px] xl:pr-20'>
        <Message />

        <div className='flex flex-1 flex-col lg:mt-4 lg:block lg:flex-none'>
          <section
            aria-labelledby='login-title'
            className={cn(
              // HP: a sheet over the photo, reaching the bottom edge
              'bg-card relative flex-1 rounded-t-[28px] px-6 pt-[26px] pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_-10px_32px_rgb(0_8_26/0.45)]',
              // Desktop: a floating card
              'lg:w-[440px] lg:flex-none lg:rounded-[24px] lg:px-10 lg:pt-10 lg:pb-8 lg:shadow-[0_24px_64px_rgb(0_8_26/0.5)]'
            )}
          >
            <div className='mx-auto flex w-full max-w-[440px] flex-col gap-4 lg:max-w-none lg:gap-[22px]'>
              <div className='flex flex-col gap-1 lg:gap-1.5'>
                <p className='text-brand-blue-600 text-[11px] leading-[14px] font-bold tracking-[0.1em] uppercase'>
                  Akses internal PLN
                </p>
                <h1
                  id='login-title'
                  className='text-text-primary text-2xl leading-8 font-bold tracking-[-0.01em]'
                >
                  Masuk ke SPARK Engine
                </h1>
                <p className='text-text-secondary hidden text-sm leading-5 lg:block'>
                  Gunakan akun PLN Anda.
                </p>
              </div>
              <LoginForm next={next} />
            </div>
          </section>
          {/* Centred under the card, on the bottom edge */}
          <p className='text-text-on-dark-muted absolute bottom-5 hidden w-[440px] text-center text-xs leading-4 lg:right-14 lg:block xl:right-20'>
            © 2026 PLN UP3 Surabaya Barat · Versi 1.0
          </p>
        </div>
      </div>
    </main>
  );
}

function Brand() {
  return (
    <div className='flex items-center gap-2.5 px-2 pt-1'>
      <span className='bg-brand-blue-600 text-text-on-dark flex size-9 items-center justify-center rounded-[10px]'>
        <Icons.zap className='size-5' />
      </span>
      <span className='flex flex-col'>
        <span className='text-text-on-dark text-base leading-[22px] font-bold tracking-[-0.005em]'>
          SPARK Engine
        </span>
        <span className='text-text-on-dark-muted text-xs leading-4'>PLN UP3 Surabaya Barat</span>
      </span>
    </div>
  );
}

function Message() {
  return (
    <div className='hidden max-w-[463px] flex-col gap-3.5 self-end lg:-mb-9 lg:flex'>
      <p className='text-brand-yellow text-[11px] leading-[14px] font-bold tracking-[0.1em] uppercase'>
        Perencanaan SPKLU · UP3 Surabaya Barat
      </p>
      <h2 className='text-text-on-dark text-[34px] leading-[42px] font-bold tracking-[-0.015em] xl:text-[40px] xl:leading-[48px]'>
        Pilih lokasi SPKLU berikutnya dengan data.
      </h2>
      <dl className='flex pt-1.5'>
        {HIGHLIGHTS.map((s, i) => (
          <div
            key={s.label}
            className={cn(
              'flex shrink-0 flex-col-reverse gap-0.5 pr-7 whitespace-nowrap',
              i > 0 && 'border-l border-white/18 pl-7'
            )}
          >
            <dt className='text-text-on-dark-muted text-xs leading-4'>{s.label}</dt>
            <dd className='text-text-on-dark text-xl leading-[26px] font-bold tracking-[-0.01em]'>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
