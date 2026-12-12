'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { RecBadge, REC_META } from '../components/badges';
import type { Recommendation } from '../types';
import { MAP_REGIONS, PRIORITY_RANK, REC_HINT, REGION_FILL, type MapRegion } from './data';
import { LAND_PATHS, REGION_PATHS } from './region-paths';

const W = 660;
const H = 400;
const pct = (value: number, total: number) => `${(value / total) * 100}%`;
const RECS = Object.keys(REC_META) as Recommendation[];
/** Filter chip look shared with the rest of SPARK. */
const CHIP =
  'border-border-default text-text-secondary hover:text-text-primary data-pressed:border-primary data-pressed:bg-primary/10 data-pressed:text-primary gap-1.5 rounded-full px-3 text-xs transition-colors duration-150 ease-(--ease-out)';
const REC_TEXT: Record<Recommendation, string> = {
  invest: 'text-rec-invest-text',
  partnership: 'text-rec-partner-text',
  optimize: 'text-rec-optimize-text',
  explore: 'text-rec-explore-text'
};

interface PriorityMapProps {
  selectedId: string | null;
  hoveredId: string | null;
  hidden: ReadonlySet<Recommendation>;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

/** Choropleth of the UP3 regions in Jawa Timur, coloured by their main recommendation. */
export function PriorityMap({
  selectedId,
  hoveredId,
  hidden,
  onHover,
  onSelect
}: PriorityMapProps) {
  const hovered = MAP_REGIONS.find((r) => r.id === hoveredId && !hidden.has(r.recommendation));

  return (
    <div className='bg-brand-blue-50 @container relative aspect-[660/400] w-full overflow-hidden rounded-xl select-none'>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className='absolute inset-0 size-full'
        role='img'
        aria-label='Peta wilayah UP3 Jawa Timur berwarna menurut rekomendasi'
      >
        <g transform='translate(-29.2 -1.1)' pointerEvents='none'>
          <path d={LAND_PATHS.centralJava} fill='var(--border-default)' />
          <path d={LAND_PATHS.eastJava} fill='var(--card)' stroke='var(--card)' strokeWidth={1.5} />
          <path
            d={LAND_PATHS.madura}
            fill={REGION_FILL.explore}
            stroke='var(--card)'
            strokeWidth={1.5}
          />
        </g>

        <g>
          {MAP_REGIONS.map((region) => {
            const isHidden = hidden.has(region.recommendation);
            const dimmed = selectedId !== null && selectedId !== region.id;
            return (
              <path
                key={region.id}
                d={REGION_PATHS[region.id]}
                fill={REGION_FILL[region.recommendation]}
                stroke='var(--card)'
                strokeWidth={1.5}
                className='cursor-pointer transition-opacity duration-200 ease-(--ease-out)'
                style={{
                  opacity: isHidden ? 0 : dimmed ? 0.55 : 1,
                  pointerEvents: isHidden ? 'none' : undefined
                }}
                onPointerEnter={() => onHover(region.id)}
                onPointerLeave={() => onHover(null)}
                onClick={() => onSelect(selectedId === region.id ? null : region.id)}
              />
            );
          })}
        </g>

        {/* Outline layer: drawn above every fill so a shared border never hides it. */}
        <g pointerEvents='none' fill='none' stroke='var(--text-primary)' strokeLinejoin='round'>
          {MAP_REGIONS.map((region) => {
            const opacity = hidden.has(region.recommendation)
              ? 0
              : region.id === selectedId
                ? 1
                : region.id === hoveredId
                  ? 0.45
                  : 0;
            return (
              <path
                key={region.id}
                d={REGION_PATHS[region.id]}
                strokeWidth={2}
                className='transition-opacity duration-150 ease-(--ease-out)'
                style={{ opacity }}
              />
            );
          })}
        </g>

        <g pointerEvents='none' fontSize={12} fill='var(--text-secondary)'>
          {MAP_REGIONS.filter((r) => r.label).map((region) => (
            <text
              key={region.id}
              x={region.label!.x}
              y={region.label!.y + 12}
              className='transition-opacity duration-200'
              style={{ opacity: hidden.has(region.recommendation) ? 0 : 1 }}
            >
              {region.name}
            </text>
          ))}
          <text x={450.5} y={84}>
            Madura
          </text>
          <g fill='var(--text-muted)' fontStyle='italic'>
            <text x={598} y={70}>
              Laut Jawa
            </text>
            <text x={270} y={386}>
              Samudra Hindia
            </text>
          </g>
          <text x={442} y={396} fontSize={10} fill='var(--text-muted)'>
            Garis pantai © OpenStreetMap contributors
          </text>
        </g>

        {/* Pilot area marker for UP3 Surabaya Barat */}
        <g
          pointerEvents='none'
          className='transition-opacity duration-200'
          style={{ opacity: hidden.has('invest') ? 0 : 1 }}
        >
          <path
            d='M345.68 48V105.8'
            stroke='var(--text-primary)'
            strokeWidth={1.5}
            strokeDasharray='1.445 2.89'
          />
          <circle
            cx={345.68}
            cy={116.8}
            r={10.25}
            fill='none'
            stroke='var(--text-primary)'
            strokeWidth={1.5}
          />
          <circle
            cx={345.68}
            cy={116.8}
            r={3.5}
            fill='var(--text-primary)'
            stroke='var(--card)'
            strokeWidth={2}
          />
        </g>
      </svg>

      {MAP_REGIONS.filter((r) => r.pill).map((region) => (
        <RegionPill
          key={region.id}
          region={region}
          hidden={hidden.has(region.recommendation)}
          selected={selectedId === region.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      <AnimatePresence>
        {hovered && <RegionTooltip key={hovered.id} region={hovered} />}
      </AnimatePresence>
    </div>
  );
}

interface RegionPillProps {
  region: MapRegion;
  hidden: boolean;
  selected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

/** Numbered priority label. #1 is the dark "area percontohan" pill from the design. */
function RegionPill({ region, hidden, selected, onHover, onSelect }: RegionPillProps) {
  const rank = PRIORITY_RANK[region.id];
  const lead = rank === 1;
  return (
    <Toggle
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      pressed={selected}
      onPressedChange={(pressed) => onSelect(pressed ? region.id : null)}
      aria-label={`Prioritas ${rank}: ${region.name}, skor ${region.score}`}
      onPointerEnter={() => onHover(region.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(region.id)}
      onBlur={() => onHover(null)}
      className={cn(
        'absolute h-auto min-w-0 gap-1.5 rounded-full py-[3px] pr-[9px] pl-[3px] text-xs leading-4 font-semibold',
        'transition-[opacity,transform,box-shadow] duration-200 ease-(--ease-out) hover:-translate-y-px',
        lead
          ? 'bg-text-primary hover:bg-text-primary aria-pressed:bg-text-primary gap-2 py-1 pr-3 pl-1 shadow-[0_4px_14px_0_rgb(18_34_54/0.22)]'
          : 'bg-card hover:bg-card aria-pressed:bg-card shadow-[0_3px_10px_0_rgb(18_34_54/0.16)]',
        selected && 'ring-text-primary ring-2',
        hidden && 'pointer-events-none scale-95 opacity-0'
      )}
      style={{ left: pct(region.pill!.x, W), top: pct(region.pill!.y, H) }}
    >
      <span
        className={cn(
          'rounded-full px-1.5 py-px',
          lead ? 'bg-brand-yellow text-text-primary' : 'bg-text-primary text-primary-foreground'
        )}
      >
        {rank}
      </span>
      <span
        className={cn(
          '@max-[480px]:hidden',
          lead ? 'text-primary-foreground' : 'text-text-primary'
        )}
      >
        {region.name}
      </span>
      <span className={lead ? 'text-brand-yellow' : REC_TEXT[region.recommendation]}>
        {region.score}
      </span>
      {lead && (
        <span className='text-primary-foreground/70 font-normal @max-[560px]:hidden'>
          · area percontohan
        </span>
      )}
    </Toggle>
  );
}

/** Above its anchor, or below it near the top edge so the map never clips it. */
function tooltipAnchor(region: MapRegion) {
  if (region.pill) {
    const lead = PRIORITY_RANK[region.id] === 1;
    const above = region.pill.y >= 110;
    return {
      x: region.pill.x + (lead ? 145 : 50),
      y: above ? region.pill.y : region.pill.y + (lead ? 26 : 24),
      above
    };
  }
  return { ...region.center, above: region.center.y >= 110 };
}

function RegionTooltip({ region }: { region: MapRegion }) {
  const anchor = tooltipAnchor(region);
  const left = Math.min(85, Math.max(15, (anchor.x / W) * 100));
  return (
    <motion.div
      role='tooltip'
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{
        opacity: 1,
        scale: 1,
        transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] }
      }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className='pointer-events-none absolute z-10 w-max max-w-56'
      style={{
        left: `${left}%`,
        top: pct(anchor.y, H),
        translateX: '-50%',
        translateY: anchor.above ? 'calc(-100% - 8px)' : '8px',
        transformOrigin: anchor.above ? 'bottom center' : 'top center'
      }}
    >
      <div className='bg-card ring-foreground/10 rounded-lg px-3 py-2 shadow-md ring-1'>
        <div className='flex items-center gap-2'>
          <span className='text-text-primary text-sm leading-5 font-semibold'>{region.name}</span>
          <span className='text-text-primary ml-auto text-sm leading-5 font-bold tabular-nums'>
            {region.score}
            <span className='text-text-muted text-xs font-normal'>/100</span>
          </span>
        </div>
        <div className='mt-1 flex items-center gap-2'>
          <RecBadge value={region.recommendation} className='h-5 px-2' />
          <span className='text-text-muted text-xs'>{REC_HINT[region.recommendation]}</span>
        </div>
        <p className='text-text-secondary mt-1.5 text-xs leading-4'>{region.note}</p>
      </div>
    </motion.div>
  );
}

interface MapLegendProps {
  hidden: ReadonlySet<Recommendation>;
  onToggle: (rec: Recommendation) => void;
}

/** Legend chips double as layer toggles. */
export function MapLegend({ hidden, onToggle }: MapLegendProps) {
  return (
    <div
      className='flex flex-wrap items-center gap-2'
      role='group'
      aria-label='Tampilkan rekomendasi'
    >
      {RECS.map((rec) => {
        const on = !hidden.has(rec);
        return (
          <Toggle
            key={rec}
            variant='outline'
            size='sm'
            pressed={on}
            onPressedChange={() => onToggle(rec)}
            className={CHIP}
          >
            <span
              aria-hidden
              className={cn(
                'size-2.5 rounded-[3px] border transition-[background-color,border-color] duration-150',
                on ? 'border-transparent' : 'border-border-strong bg-transparent'
              )}
              style={on ? { background: REGION_FILL[rec] } : undefined}
            />
            <span className='font-semibold'>{REC_META[rec].label}</span>
            <span className='text-text-muted group-data-pressed/toggle:text-primary/75'>
              {REC_HINT[rec]}
            </span>
          </Toggle>
        );
      })}
    </div>
  );
}
