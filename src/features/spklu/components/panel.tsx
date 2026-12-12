import { cn } from '@/lib/utils';

interface PanelProps extends Omit<React.ComponentProps<'section'>, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

/** White card with the SPARK section header (Judul bagian 16/22 bold + Keterangan 12/16). */
export function Panel({ title, description, action, className, children, ...props }: PanelProps) {
  return (
    <section
      className={cn('bg-card border-border-default rounded-2xl border p-5', className)}
      {...props}
    >
      {(title || action) && (
        <header className='mb-4 flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            {title && (
              <h2 className='text-text-primary text-base leading-[22px] font-bold tracking-[-0.01em]'>
                {title}
              </h2>
            )}
            {description && (
              <p className='text-text-muted mt-0.5 text-xs leading-4'>{description}</p>
            )}
          </div>
          {action && <div className='shrink-0'>{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Overline label: 11/14 bold, tracked, muted. */
export function Overline({ className, ...props }: React.ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'text-text-muted text-[11px] leading-[14px] font-bold tracking-[0.06em] uppercase',
        className
      )}
      {...props}
    />
  );
}
