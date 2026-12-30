'use client';

import Link from 'next/link';
import { GoBackButton } from '@/components/go-back-button';
import { Icons } from '@/components/icons';
import { StatusPage } from '@/components/status-page';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// The copy and actions for each full-page state, shared by the route files
// (not-found.tsx, error.tsx) and access fallbacks.

const dashboardLink = (
  <Link href='/dashboard/ringkasan' className={cn(buttonVariants())}>
    Kembali ke Ringkasan
  </Link>
);

export function NotFoundState({
  title = 'Halaman tidak ditemukan',
  description = 'Halaman ini tidak ada atau sudah dipindahkan. Periksa alamatnya, atau kembali ke Ringkasan.',
  className
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <StatusPage
      className={className}
      code='404'
      title={title}
      description={description}
      actions={
        <>
          <GoBackButton />
          {dashboardLink}
        </>
      }
    />
  );
}

export function ErrorState({
  digest,
  onRetry,
  retrying = false,
  className
}: {
  /** Next's server error digest: matches the server log entry, safe to show users */
  digest?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}) {
  return (
    <StatusPage
      className={className}
      code='500'
      title='Halaman gagal dimuat'
      description='Server data mungkin sedang tidak bisa dihubungi. Coba lagi, dan hubungi admin kalau terus terjadi.'
      actions={
        <>
          {onRetry && (
            <Button onClick={onRetry} disabled={retrying}>
              {retrying && <Icons.spinner className='animate-spin' />}
              {retrying ? 'Mencoba lagi…' : 'Coba lagi'}
            </Button>
          )}
          <Link href='/dashboard/ringkasan' className={cn(buttonVariants({ variant: 'outline' }))}>
            Kembali ke Ringkasan
          </Link>
        </>
      }
      footer={
        digest && (
          <p className='text-muted-foreground text-xs'>
            Kode galat: <span className='font-mono'>{digest}</span>
          </p>
        )
      }
    />
  );
}

export function ForbiddenState({ className }: { className?: string }) {
  return (
    <StatusPage
      className={className}
      code='403'
      title='Akses dibatasi'
      description='Akun Anda belum punya izin membuka halaman ini. Minta akses ke admin.'
      actions={
        <>
          <GoBackButton />
          {dashboardLink}
        </>
      }
    />
  );
}
