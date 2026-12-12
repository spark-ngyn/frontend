import { cn } from '@/lib/utils';

interface MeterProps {
  /** 0–100 */
  value: number;
  className?: string;
  fillClassName?: string;
  /** Optional marker (e.g. 80% safe line) at this percentage. */
  marker?: number;
  label?: string;
}

/**
 * Horizontal bar. The fill animates with transform (scaleX) so it stays on the compositor
 * when weights change many times a second.
 */
export function Meter({ value, className, fillClassName, marker, label }: MeterProps) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role='meter'
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={cn('bg-border-default relative h-1.5 overflow-hidden rounded-full', className)}
    >
      <div
        className={cn(
          'bg-primary absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-(--ease-out) motion-reduce:transition-none',
          fillClassName
        )}
        style={{ transform: `scaleX(${pct / 100})` }}
      />
      {marker !== undefined && (
        <div
          aria-hidden
          className='bg-text-secondary absolute inset-y-0 w-0.5 rounded-full'
          style={{ left: `${marker}%` }}
        />
      )}
    </div>
  );
}
