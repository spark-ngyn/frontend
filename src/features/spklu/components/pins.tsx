import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { Recommendation, Utilization } from '../types';

const EXISTING_TONE: Record<Utilization, string> = {
  normal: 'bg-brand-blue-600',
  padat: 'bg-status-critical',
  sepi: 'bg-rec-explore'
};

export const UTILIZATION_LABEL: Record<Utilization, string> = {
  padat: 'Sering antre',
  normal: 'Normal',
  sepi: 'Sepi'
};

interface PinExistingProps {
  utilization: Utilization;
  className?: string;
  size?: 'sm' | 'md';
}

/** Pin SPKLU Eksisting: biru normal, merah sering antre (dipakai ≥18%), abu sepi (<5%). */
export function PinExisting({ utilization, className, size = 'md' }: PinExistingProps) {
  return (
    <span
      className={cn(
        'ring-card inline-flex items-center justify-center rounded-full text-white shadow-md ring-2',
        size === 'md' ? 'size-6' : 'size-4',
        EXISTING_TONE[utilization],
        className
      )}
    >
      <Icons.zap className={size === 'md' ? 'size-3.5' : 'size-2.5'} stroke={2.4} />
    </span>
  );
}

const CANDIDATE_TONE: Record<Recommendation, { bg: string; tip: string }> = {
  invest: { bg: 'bg-rec-invest', tip: 'border-t-rec-invest' },
  partnership: { bg: 'bg-rec-partner', tip: 'border-t-rec-partner' },
  optimize: { bg: 'bg-rec-optimize', tip: 'border-t-rec-optimize' },
  explore: { bg: 'bg-rec-explore', tip: 'border-t-rec-explore' }
};

interface PinCandidateProps {
  score: number;
  recommendation: Recommendation;
  active?: boolean;
  className?: string;
}

/** Pin Kandidat: score chip with a tail; colour = recommendation. Anchor it at the bottom. */
export function PinCandidate({ score, recommendation, active, className }: PinCandidateProps) {
  const tone = CANDIDATE_TONE[recommendation];
  return (
    <span className={cn('relative inline-flex flex-col items-center', className)}>
      <span
        className={cn(
          'ring-card inline-flex h-6 items-center gap-1 rounded-lg px-1.5 text-xs leading-4 font-semibold text-white shadow-md ring-2 transition-transform duration-200 ease-(--ease-out)',
          tone.bg,
          active && 'scale-110'
        )}
      >
        <Icons.pinBolt className='size-3.5' />
        <span className='tabular-nums'>{score}</span>
      </span>
      <span
        aria-hidden
        className={cn('-mt-px size-0 border-x-[5px] border-t-[6px] border-x-transparent', tone.tip)}
      />
    </span>
  );
}
