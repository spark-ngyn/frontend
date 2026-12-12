import { cn } from '@/lib/utils';
import Image from 'next/image';
import type { StationPlan } from '../types';

// Variant rules from Figma "Ilustrasi stasiun · aturan pakai":
// - vehicles: cars only → Mobil, bikes only → Motor, cars + bikes → Mobil + Motor
// - car machines: DC only → DC, AC only → AC, both → Campuran
// - car size by DC + AC: 1–2 Kecil, 3–5 Sedang, 6+ Besar; bike size by boxes: 1 Kecil, 2+ Besar
// Exact numbers always come from data; the picture is mood only, so "Ilustrasi" stays visible.
export function stationVariant({
  dc,
  ac,
  motorBoxes
}: Pick<StationPlan, 'dc' | 'ac' | 'motorBoxes'>) {
  const cars = dc + ac;
  if (cars === 0) return motorBoxes >= 2 ? 'motor-besar' : 'motor-kecil';
  const machine = dc && ac ? 'campuran' : dc ? 'dc' : 'ac';
  const size = cars >= 6 ? 'besar' : cars >= 3 ? 'sedang' : 'kecil';
  return motorBoxes > 0 ? `mobil-motor-${machine}-${size}` : `mobil-${machine}-${size}`;
}

interface StationIllustrationProps {
  plan: Pick<StationPlan, 'dc' | 'ac' | 'motorBoxes'>;
  className?: string;
  priority?: boolean;
  label?: boolean;
}

export function StationIllustration({
  plan,
  className,
  priority,
  label = true
}: StationIllustrationProps) {
  const variant = stationVariant(plan);
  return (
    <div className={cn('relative aspect-video overflow-hidden rounded-xl', className)}>
      <Image
        key={variant}
        src={`/spklu/stasiun/${variant}.webp`}
        alt={`Ilustrasi SPKLU: ${plan.dc} DC, ${plan.ac} AC, ${plan.motorBoxes} kotak motor`}
        fill
        sizes='(min-width: 1024px) 480px, 100vw'
        priority={priority}
        className='animate-in fade-in object-contain duration-300'
      />
      {label && (
        <span className='text-text-secondary absolute right-2.5 bottom-2.5 rounded-full bg-white/85 px-2 py-0.5 text-xs leading-4'>
          Ilustrasi
        </span>
      )}
    </div>
  );
}
