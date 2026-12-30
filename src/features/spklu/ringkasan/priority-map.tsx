'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Toggle } from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import { RecBadge, REC_META } from '../components/badges';
import { carsPerUnit, provinceName } from '../lib/dataset';
import { formatNumber } from '../lib/format';
import { useSpark } from '../store';
import type { PriorityArea, Province, Recommendation } from '../types';
import { REC_HINT, REGION_FILL, priorityRank } from './data';
import { JAVA_MAP, projectJava } from './java-map';
import { PROVINCE_PATHS } from './region-paths';

const { width: W, height: H } = JAVA_MAP;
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
const SEA_LABELS = [
  { text: 'Laut Jawa', at: projectJava([-6.05, 110.4]) },
  { text: 'Samudra Hindia', at: projectJava([-8.4, 107.3]) }
];

interface PriorityMapProps {
  /** A province id or a priority area id. */
  selectedId: string | null;
  hoveredId: string | null;
  hidden: ReadonlySet<Recommendation>;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

/** Choropleth of Java's provinces by main recommendation, with the priority kab/kota. */
export function PriorityMap({
  selectedId,
  hoveredId,
  hidden,
  onHover,
  onSelect
}: PriorityMapProps) {
  const { data } = useSpark();
  const { provinces, priorityAreas } = data;
  const areaOf = (id: string | null) => priorityAreas.find((a) => a.id === id);
  const provinceOf = (id: string | null) => provinces.find((p) => p.id === id);
  const focus = provinceOf(selectedId)?.id ?? areaOf(selectedId)?.province ?? null;
  const hoveredProvince = provinceOf(hoveredId);
  const hoveredArea = areaOf(hoveredId);
  const tooltip =
    hoveredArea && !hidden.has(hoveredArea.recommendation)
      ? { kind: 'area' as const, area: hoveredArea }
      : hoveredProvince && !hidden.has(hoveredProvince.recommendation)
        ? { kind: 'province' as const, province: hoveredProvince }
        : null;

  return (
    <div className='bg-brand-blue-50 @container relative aspect-[900/305] w-full overflow-hidden rounded-xl select-none'>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className='absolute inset-0 size-full'
        role='img'
        aria-label='Peta provinsi di Pulau Jawa berwarna menurut rekomendasi'
      >
        <g pointerEvents='none' fill='var(--card)' stroke='var(--border-default)'>
          {provinces.map((p) => (
            <path key={p.id} d={PROVINCE_PATHS[p.id]} />
          ))}
        </g>

        <g>
          {provinces.map((p) => {
            const isHidden = hidden.has(p.recommendation);
            const dimmed = focus !== null && focus !== p.id;
            return (
              <path
                key={p.id}
                d={PROVINCE_PATHS[p.id]}
                fill={REGION_FILL[p.recommendation]}
                stroke='var(--card)'
                strokeWidth={1.5}
                className='cursor-pointer transition-opacity duration-200 ease-(--ease-out)'
                style={{
                  opacity: isHidden ? 0 : dimmed ? 0.55 : 1,
                  pointerEvents: isHidden ? 'none' : undefined
                }}
                onPointerEnter={() => onHover(p.id)}
                onPointerLeave={() => onHover(null)}
                onClick={() => onSelect(selectedId === p.id ? null : p.id)}
              />
            );
          })}
        </g>

        {/* Outline layer: drawn above every fill so a shared border never hides it. */}
        <g pointerEvents='none' fill='none' stroke='var(--text-primary)' strokeLinejoin='round'>
          {provinces.map((p) => {
            const opacity = hidden.has(p.recommendation)
              ? 0
              : p.id === focus
                ? 1
                : p.id === hoveredId
                  ? 0.45
                  : 0;
            return (
              <path
                key={p.id}
                d={PROVINCE_PATHS[p.id]}
                strokeWidth={2}
                className='transition-opacity duration-150 ease-(--ease-out)'
                style={{ opacity }}
              />
            );
          })}
        </g>

        <g pointerEvents='none' fontSize={12} fill='var(--text-secondary)' textAnchor='middle'>
          {provinces
            .filter((p) => p.id !== 'diy')
            .map((p) => {
              const at = projectJava(p.labelAt);
              return (
                <text key={p.id} x={at.x} y={at.y}>
                  {p.name}
                </text>
              );
            })}
          <g fill='var(--text-muted)' fontStyle='italic'>
            {SEA_LABELS.map((l) => (
              <text key={l.text} x={l.at.x} y={l.at.y}>
                {l.text}
              </text>
            ))}
          </g>
          <text x={W - 8} y={H - 8} fontSize={10} fill='var(--text-muted)' textAnchor='end'>
            Batas provinsi © BAKOSURTANAL
          </text>
        </g>

        {/* City dots, with a dashed leader to the pill when the pill sits away from it. */}
        <g pointerEvents='none'>
          {priorityAreas.map((a) => {
            const dot = projectJava(a.at);
            const pill = projectJava(a.pillAt);
            return (
              <g
                key={a.id}
                className='transition-opacity duration-200'
                style={{ opacity: hidden.has(a.recommendation) ? 0 : 1 }}
              >
                <path
                  d={`M${dot.x} ${dot.y}L${pill.x} ${pill.y}`}
                  stroke='var(--text-primary)'
                  strokeWidth={1.25}
                  strokeDasharray='1.5 3'
                />
                {a.pilot && (
                  <circle
                    cx={dot.x}
                    cy={dot.y}
                    r={9}
                    fill='none'
                    stroke='var(--text-primary)'
                    strokeWidth={1.5}
                  />
                )}
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={3.5}
                  fill='var(--text-primary)'
                  stroke='var(--card)'
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {priorityAreas.map((area) => (
        <AreaPill
          key={area.id}
          area={area}
          hidden={hidden.has(area.recommendation)}
          selected={selectedId === area.id}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      <AnimatePresence>
        {tooltip?.kind === 'area' && <AreaTooltip key={tooltip.area.id} area={tooltip.area} />}
        {tooltip?.kind === 'province' && (
          <ProvinceTooltip key={tooltip.province.id} province={tooltip.province} />
        )}
      </AnimatePresence>
    </div>
  );
}

interface AreaPillProps {
  area: PriorityArea;
  hidden: boolean;
  selected: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
}

/** Numbered priority label, centred on its anchor. #1 gets the dark pill from the design. */
function AreaPill({ area, hidden, selected, onHover, onSelect }: AreaPillProps) {
  const { data } = useSpark();
  const rank = priorityRank(data, area.id);
  const lead = rank === 1;
  const at = projectJava(area.pillAt);
  return (
    <div
      className='absolute -translate-x-1/2 -translate-y-1/2'
      style={{ left: pct(at.x, W), top: pct(at.y, H) }}
    >
      <Toggle
        tabIndex={hidden ? -1 : 0}
        aria-hidden={hidden || undefined}
        pressed={selected}
        onPressedChange={(pressed) => onSelect(pressed ? area.id : null)}
        aria-label={`Prioritas ${rank}: ${area.name}, skor ${area.score}`}
        onPointerEnter={() => onHover(area.id)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(area.id)}
        onBlur={() => onHover(null)}
        className={cn(
          'h-auto min-w-0 gap-1.5 rounded-full py-[3px] pr-[9px] pl-[3px] text-xs leading-4 font-semibold whitespace-nowrap',
          'transition-[opacity,transform,box-shadow] duration-200 ease-(--ease-out) hover:-translate-y-px',
          lead
            ? 'bg-text-primary hover:bg-text-primary aria-pressed:bg-text-primary shadow-[0_4px_14px_0_rgb(18_34_54/0.22)]'
            : 'bg-card hover:bg-card aria-pressed:bg-card shadow-[0_3px_10px_0_rgb(18_34_54/0.16)]',
          selected && 'ring-text-primary ring-2',
          hidden && 'pointer-events-none scale-95 opacity-0'
        )}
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
          {area.short}
        </span>
        <span className={lead ? 'text-brand-yellow' : REC_TEXT[area.recommendation]}>
          {area.score}
        </span>
        {area.pilot && (
          <span className='text-text-muted font-normal @max-[560px]:hidden'>
            · area percontohan
          </span>
        )}
      </Toggle>
    </div>
  );
}

/** Above its anchor, or below it near the top edge so the map never clips it. */
function Tooltip({ at, children }: { at: { x: number; y: number }; children: React.ReactNode }) {
  const above = at.y >= 110;
  const left = Math.min(85, Math.max(15, (at.x / W) * 100));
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
      className='pointer-events-none absolute z-10 w-max max-w-60'
      style={{
        left: `${left}%`,
        top: pct(at.y, H),
        translateX: '-50%',
        translateY: above ? 'calc(-100% - 14px)' : '14px',
        transformOrigin: above ? 'bottom center' : 'top center'
      }}
    >
      <div className='bg-card ring-foreground/10 rounded-lg px-3 py-2 shadow-md ring-1'>
        {children}
      </div>
    </motion.div>
  );
}

function TooltipHead({ title, score, rec }: { title: string; score: number; rec: Recommendation }) {
  return (
    <>
      <div className='flex items-center gap-2'>
        <span className='text-text-primary text-sm leading-5 font-semibold'>{title}</span>
        <span className='text-text-primary ml-auto text-sm leading-5 font-bold tabular-nums'>
          {score}
          <span className='text-text-muted text-xs font-normal'>/100</span>
        </span>
      </div>
      <div className='mt-1 flex items-center gap-2'>
        <RecBadge value={rec} className='h-5 px-2' />
        <span className='text-text-muted text-xs'>{REC_HINT[rec]}</span>
      </div>
    </>
  );
}

function AreaTooltip({ area }: { area: PriorityArea }) {
  const { data } = useSpark();
  return (
    <Tooltip at={projectJava(area.pillAt)}>
      <TooltipHead title={area.name} score={area.score} rec={area.recommendation} />
      <p className='text-text-secondary mt-1.5 text-xs leading-4'>{area.note}</p>
      <p className='text-text-muted mt-1 text-xs leading-4'>{provinceName(data, area.province)}</p>
    </Tooltip>
  );
}

function ProvinceTooltip({ province: p }: { province: Province }) {
  return (
    <Tooltip at={projectJava(p.labelAt)}>
      <TooltipHead title={p.name} score={p.score} rec={p.recommendation} />
      <p className='text-text-secondary mt-1.5 text-xs leading-4'>{p.note}</p>
      <dl className='border-border-default mt-2 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 border-t pt-2 text-xs leading-4'>
        <dt className='text-text-muted'>Mobil listrik (est.)</dt>
        <dd className='text-text-primary text-right font-semibold tabular-nums'>
          {formatNumber(p.evCars)}
        </dd>
        <dt className='text-text-muted'>Unit SPKLU</dt>
        <dd className='text-text-primary text-right font-semibold tabular-nums'>
          {formatNumber(p.units)}
        </dd>
        <dt className='text-text-muted'>Mobil per unit</dt>
        <dd className='text-text-primary text-right font-semibold tabular-nums'>
          {formatNumber(carsPerUnit(p))}
        </dd>
      </dl>
    </Tooltip>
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
