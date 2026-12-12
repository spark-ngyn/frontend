'use client';

import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { AnimatedNumber } from '../components/animated-number';
import { REC_META } from '../components/badges';
import { Overline } from '../components/panel';
import type { Recommendation } from '../types';
import { LAYER_SECTIONS } from './data';
import { usePeta } from './peta-context';

const RECS: Recommendation[] = ['invest', 'partnership', 'optimize', 'explore'];

/** Filter chip: shadcn Toggle (outline, sm), pill-shaped, tinted with the recommendation when on. */
const CHIP =
  'text-text-muted hover:text-text-secondary border-border-default gap-1.5 rounded-full pr-2.5 pl-2 text-xs leading-4 font-semibold transition-[background-color,color,border-color] duration-150 ease-(--ease-out) aria-pressed:border-transparent aria-pressed:bg-(--chip-bg) aria-pressed:text-(--chip-fg) aria-pressed:hover:bg-(--chip-bg) aria-pressed:hover:text-(--chip-fg)';

const CHIP_BG: Record<Recommendation, string> = {
  invest: 'var(--rec-invest-bg)',
  partnership: 'var(--rec-partner-bg)',
  optimize: 'var(--rec-optimize-bg)',
  explore: 'var(--rec-explore-bg)'
};

const CHIP_FG: Record<Recommendation, string> = {
  invest: 'var(--rec-invest-text)',
  partnership: 'var(--rec-partner-text)',
  optimize: 'var(--rec-optimize-text)',
  explore: 'var(--rec-explore-text)'
};

export interface VisibleStats {
  ev: number;
  stations: number;
  machines: number;
  candidates: number;
  invest: number;
}

interface LayerPanelProps {
  stats: VisibleStats;
  className?: string;
}

/** "Tampilkan di peta": layer switches, recommendation filter and visible-area summary. */
export function LayerPanel({ stats, className }: LayerPanelProps) {
  const { layers, setLayer, recFilter, toggleRec, setPanelOpen } = usePeta();

  return (
    <aside
      aria-label='Lapisan peta'
      className={cn(
        'bg-card border-border-default flex flex-col gap-[18px] overflow-y-auto rounded-2xl border p-5',
        className
      )}
    >
      <div className='flex items-center gap-2'>
        <Icons.layers className='text-brand-blue-600 size-[18px]' />
        <h2 className='text-text-primary flex-1 text-base leading-[22px] font-bold tracking-[-0.005em]'>
          Tampilkan di peta
        </h2>
        <Button
          type='button'
          variant='outline'
          size='icon-sm'
          aria-label='Ciutkan panel'
          title='Ciutkan panel'
          onClick={() => setPanelOpen(false)}
          className='border-border-default text-text-secondary bg-card rounded-lg'
        >
          <Icons.chevronsLeft />
        </Button>
      </div>

      {LAYER_SECTIONS.map((section) => (
        <section key={section.title} className='flex flex-col gap-2.5'>
          <Overline>{section.title}</Overline>
          {section.layers.map((layer) => {
            const on = layers[layer.key];
            const labelId = `lapisan-${layer.key}`;
            return (
              <div key={layer.key} className='flex items-center gap-3'>
                {/* htmlFor reaches the Switch's hidden input, so the whole text toggles it */}
                <label
                  htmlFor={`${labelId}-saklar`}
                  className='min-w-0 flex-1 cursor-pointer select-none'
                >
                  <span
                    id={labelId}
                    className={cn(
                      'block text-sm leading-5 font-semibold transition-colors duration-150',
                      on ? 'text-text-primary' : 'text-text-secondary'
                    )}
                  >
                    {layer.label}
                  </span>
                  <span id={`${labelId}-hint`} className='text-text-muted block text-xs leading-4'>
                    {layer.hint}
                  </span>
                </label>
                <Switch
                  id={`${labelId}-saklar`}
                  checked={on}
                  onCheckedChange={(checked) => setLayer(layer.key, checked)}
                  aria-labelledby={labelId}
                  aria-describedby={`${labelId}-hint`}
                />
              </div>
            );
          })}
        </section>
      ))}

      <div className='bg-border-default h-px shrink-0' />

      <section className='flex flex-col gap-2.5'>
        <Overline>Tampilkan rekomendasi</Overline>
        <div role='group' aria-label='Tampilkan rekomendasi' className='flex flex-wrap gap-1.5'>
          {RECS.map((rec) => {
            const meta = REC_META[rec];
            return (
              <Toggle
                key={rec}
                variant='outline'
                size='sm'
                pressed={recFilter[rec]}
                onPressedChange={() => toggleRec(rec)}
                style={
                  { '--chip-bg': CHIP_BG[rec], '--chip-fg': CHIP_FG[rec] } as React.CSSProperties
                }
                className={CHIP}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-1.5 rounded-full opacity-40 transition-opacity duration-150 group-aria-pressed/toggle:opacity-100',
                    meta.dot
                  )}
                />
                {meta.label}
              </Toggle>
            );
          })}
        </div>
      </section>

      <section
        aria-label='Ringkasan area yang terlihat'
        className='bg-bg-subtle flex flex-col gap-2.5 rounded-xl p-3.5'
      >
        <p className='text-text-secondary text-xs leading-4 font-semibold'>Di area yang terlihat</p>
        <StatRow icon={<Icons.car />}>
          <AnimatedNumber value={stats.ev} />
          <Sub>mobil listrik terdaftar</Sub>
        </StatRow>
        <StatRow icon={<Icons.plug />}>
          <span>
            <AnimatedNumber value={stats.stations} /> SPKLU
          </span>
          <Sub>
            <AnimatedNumber value={stats.machines} /> mesin pengisian
          </Sub>
        </StatRow>
        <StatRow icon={<Icons.pinPlus />}>
          <span>
            <AnimatedNumber value={stats.candidates} /> kandidat
          </span>
          <Sub>
            <AnimatedNumber value={stats.invest} /> layak Invest
          </Sub>
        </StatRow>
      </section>
    </aside>
  );
}

function StatRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className='flex items-center gap-2.5'>
      <span className='bg-card border-border-default text-brand-blue-600 flex size-[30px] shrink-0 items-center justify-center rounded-lg border [&_svg]:size-4'>
        {icon}
      </span>
      <div className='text-text-primary flex flex-col text-sm leading-5 font-semibold'>
        {children}
      </div>
    </div>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <span className='text-text-muted text-xs leading-4 font-normal'>{children}</span>;
}

/** Collapsed panel: a chip over the map that opens it again (Figma 02b). */
export function LayerChip({ className }: { className?: string }) {
  const { layers, setPanelOpen } = usePeta();
  const active = Object.values(layers).filter(Boolean).length;

  return (
    <Button
      type='button'
      variant='outline'
      data-map-interactive
      onClick={() => setPanelOpen(true)}
      aria-label={`Buka panel lapisan peta, ${active} aktif`}
      className={cn(
        'bg-card border-border-default text-text-primary hover:bg-bg-subtle h-10 gap-2 rounded-xl pr-2.5 pl-3 text-sm font-semibold shadow-md',
        className
      )}
    >
      <Icons.layers className='text-brand-blue-600 size-[18px]' />
      Lapisan peta
      <span className='bg-brand-blue-50 text-brand-blue-700 rounded-full px-2 py-0.5 text-[11px] leading-[14px] font-semibold'>
        <AnimatedNumber value={active} /> aktif
      </span>
      <Icons.chevronRight className='text-text-muted size-4' />
    </Button>
  );
}
