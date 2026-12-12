import type { Metadata } from 'next';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata: Metadata = {
  title: 'Masuk',
  robots: { index: false, follow: false }
};

// Hex outline for the brand panel's pattern (pointy-top, r = 28)
const HEX = 'M0,-28 L24.25,-14 L24.25,14 L0,28 L-24.25,14 L-24.25,-14 Z';

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className='bg-background grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]'>
      <BrandPanel />

      <section className='flex flex-col px-5 py-8 sm:px-10 lg:px-16'>
        {/* Logo for phones and tablets, where the brand panel is hidden */}
        <Brand className='lg:hidden' />

        <div className='flex flex-1 items-center justify-center py-10'>
          <div className='w-full max-w-[400px]'>
            <div className='bg-card border-border-default rounded-2xl border p-6 shadow-sm sm:p-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none'>
              <h1 className='text-text-primary text-2xl leading-8 font-bold tracking-[-0.01em]'>
                Masuk ke SPARK Engine
              </h1>
              <p className='text-text-secondary mt-1.5 mb-7 text-sm leading-5'>
                Gunakan akun tim perencana untuk membuka dashboard.
              </p>
              <LoginForm next={next} />
            </div>

            <p className='bg-brand-blue-50 text-brand-blue-700 mt-5 flex items-start gap-2 rounded-xl px-3.5 py-3 text-[13px] leading-[18px]'>
              <Icons.info className='mt-px size-4 shrink-0' />
              <span>
                Akun sementara untuk uji coba: nama pengguna <strong>admin</strong>, kata sandi{' '}
                <strong>admin</strong>.
              </span>
            </p>
          </div>
        </div>

        <p className='text-text-muted text-center text-xs leading-4'>
          © 2026 PLN UP3 Surabaya Barat · SPARK Engine
        </p>
      </section>
    </main>
  );
}

function Brand({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={
          inverted
            ? 'text-brand-blue-700 flex size-10 items-center justify-center rounded-xl bg-white'
            : 'bg-brand-blue-600 flex size-10 items-center justify-center rounded-xl text-white'
        }
      >
        <Icons.zap className='size-5' />
      </span>
      <span className='flex flex-col'>
        <span
          className={
            inverted
              ? 'text-base leading-[22px] font-bold text-white'
              : 'text-text-primary text-base leading-[22px] font-bold'
          }
        >
          SPARK Engine
        </span>
        <span
          className={
            inverted ? 'text-xs leading-4 text-white/70' : 'text-text-muted text-xs leading-4'
          }
        >
          PLN UP3 Surabaya Barat
        </span>
      </span>
    </div>
  );
}

const HIGHLIGHTS = [
  { icon: 'map', text: 'Peta permintaan mobil listrik per area 500 m' },
  { icon: 'ranking', text: 'Peringkat lokasi kandidat SPKLU dengan skor terukur' },
  { icon: 'zap', text: 'Cek beban penyulang sebelum SPKLU dibangun' }
] as const;

function BrandPanel() {
  return (
    <aside className='bg-brand-blue-700 relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col xl:p-16'>
      {/* Hex grid: the same 500 m cells the demand map uses */}
      <svg aria-hidden className='absolute inset-0 size-full text-white' preserveAspectRatio='none'>
        <defs>
          <pattern id='login-hex' width='48.5' height='84' patternUnits='userSpaceOnUse'>
            <path d={HEX} transform='translate(24.25 28)' fill='none' stroke='currentColor' />
            <path d={HEX} transform='translate(0 70)' fill='none' stroke='currentColor' />
            <path d={HEX} transform='translate(48.5 70)' fill='none' stroke='currentColor' />
          </pattern>
          <radialGradient id='login-fade' cx='78%' cy='72%' r='70%'>
            <stop offset='0' stopColor='currentColor' stopOpacity='0.22' />
            <stop offset='1' stopColor='currentColor' stopOpacity='0.03' />
          </radialGradient>
          <mask id='login-mask'>
            <rect width='100%' height='100%' fill='url(#login-fade)' />
          </mask>
        </defs>
        <rect width='100%' height='100%' fill='url(#login-hex)' mask='url(#login-mask)' />
      </svg>
      <div
        aria-hidden
        className='bg-brand-yellow absolute -right-24 -bottom-24 size-72 rounded-full opacity-20 blur-3xl'
      />

      <Brand inverted className='relative' />

      <div className='relative mt-auto max-w-[460px]'>
        <p className='text-brand-yellow text-xs leading-4 font-bold tracking-[0.08em] uppercase'>
          Perencanaan SPKLU
        </p>
        <h2 className='mt-3 text-[32px] leading-[40px] font-bold tracking-[-0.015em] text-balance xl:text-4xl xl:leading-[44px]'>
          Temukan lokasi SPKLU yang paling dibutuhkan warga.
        </h2>
        <ul className='mt-8 flex flex-col gap-3.5'>
          {HIGHLIGHTS.map((h) => {
            const Icon = Icons[h.icon];
            return (
              <li key={h.text} className='flex items-center gap-3 text-sm leading-5 text-white/85'>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/12'>
                  <Icon className='size-4' />
                </span>
                {h.text}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
