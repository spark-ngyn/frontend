import { cn } from '@/lib/utils';
import type { GridStatus, Recommendation } from '../types';

export const REC_META: Record<
  Recommendation,
  { label: string; action: string; dot: string; chip: string; fill: string }
> = {
  invest: {
    label: 'Invest',
    action: 'Bangun sendiri',
    dot: 'bg-rec-invest',
    chip: 'bg-rec-invest-bg text-rec-invest-text',
    fill: 'bg-rec-invest'
  },
  partnership: {
    label: 'Partnership',
    action: 'Gandeng mitra',
    dot: 'bg-rec-partner',
    chip: 'bg-rec-partner-bg text-rec-partner-text',
    fill: 'bg-rec-partner'
  },
  optimize: {
    label: 'Optimize',
    action: 'Tingkatkan yang ada',
    dot: 'bg-rec-optimize',
    chip: 'bg-rec-optimize-bg text-rec-optimize-text',
    fill: 'bg-rec-optimize'
  },
  explore: {
    label: 'Explore',
    action: 'Pantau dulu',
    dot: 'bg-rec-explore',
    chip: 'bg-rec-explore-bg text-rec-explore-text',
    fill: 'bg-rec-explore'
  }
};

export const GRID_META: Record<
  GridStatus,
  { label: string; dot: string; chip: string; text: string; fill: string }
> = {
  ok: {
    label: 'Siap disambung',
    dot: 'bg-status-ok',
    chip: 'bg-status-ok-bg text-status-ok-text',
    text: 'text-status-ok-text',
    fill: 'bg-status-ok'
  },
  warn: {
    label: 'Perlu tambah trafo',
    dot: 'bg-status-warn',
    chip: 'bg-status-warn-bg text-status-warn-text',
    text: 'text-status-warn-text',
    fill: 'bg-status-warn'
  },
  critical: {
    label: 'Perlu gardu baru',
    dot: 'bg-status-critical',
    chip: 'bg-status-critical-bg text-status-critical-text',
    text: 'text-status-critical-text',
    fill: 'bg-status-critical'
  }
};

interface ChipProps {
  className?: string;
  children: React.ReactNode;
  dotClass: string;
  chipClass: string;
}

function Chip({ className, children, dotClass, chipClass }: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs leading-4 font-semibold whitespace-nowrap',
        chipClass,
        className
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', dotClass)} />
      {children}
    </span>
  );
}

interface RecBadgeProps {
  value: Recommendation;
  className?: string;
}

/** Badge Rekomendasi: Invest / Partnership / Optimize / Explore. */
export function RecBadge({ value, className }: RecBadgeProps) {
  const meta = REC_META[value];
  return (
    <Chip className={className} dotClass={meta.dot} chipClass={meta.chip}>
      {meta.label}
    </Chip>
  );
}

interface GridBadgeProps {
  value: GridStatus;
  label?: string;
  className?: string;
}

/** Status Jaringan: hijau siap, kuning perlu trafo, merah perlu gardu. */
export function GridBadge({ value, label, className }: GridBadgeProps) {
  const meta = GRID_META[value];
  return (
    <Chip className={cn('rounded-md', className)} dotClass={meta.dot} chipClass={meta.chip}>
      {label ?? meta.label}
    </Chip>
  );
}
