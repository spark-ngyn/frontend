import { cn } from '@/lib/utils';

interface KpiCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  /** Green when the change is good, red when it hurts. */
  trend?: 'up' | 'down' | 'neutral';
  compare?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

/** Kartu KPI: one headline number plus its change. */
export function KpiCard({
  label,
  value,
  delta,
  trend = 'up',
  compare,
  icon,
  className
}: KpiCardProps) {
  return (
    <div
      className={cn(
        'bg-card border-border-default flex flex-col gap-2 rounded-[14px] border p-5',
        className
      )}
    >
      <div className='text-text-secondary flex items-center gap-1.5 text-sm leading-5'>
        {icon}
        {label}
      </div>
      <div className='text-text-primary text-[30px] leading-9 font-bold tracking-[-0.02em] whitespace-nowrap'>
        {value}
      </div>
      {(delta || compare) && (
        <div className='flex min-w-0 items-center gap-2 text-xs leading-4 whitespace-nowrap'>
          {delta && (
            <span
              className={cn(
                'shrink-0 font-semibold',
                trend === 'up' && 'text-text-primary',
                trend === 'down' &&
                  'bg-status-critical-bg text-status-critical-text rounded-md px-1.5 py-0.5',
                trend === 'neutral' && 'text-text-secondary'
              )}
            >
              {delta}
            </span>
          )}
          {compare && <span className='text-text-muted min-w-0 truncate'>{compare}</span>}
        </div>
      )}
    </div>
  );
}
