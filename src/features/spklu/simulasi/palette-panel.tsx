'use client';

import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { AnimatedNumber } from '../components/animated-number';
import { formatNumber, formatRupiahBillion } from '../lib/format';
import { useSpark } from '../store';
import {
  INVEST_RANGE,
  LIMITS,
  MARGIN_RANGE,
  STATION_TYPES,
  STATION_TYPE_KEYS,
  estimateInvestBillion,
  installedKw,
  landNeed,
  opexMillion,
  ratioHint,
  type Scenario,
  type StationType
} from './model';
import { formatMargin, useSimulasi } from './simulasi-context';

export function PalettePanel({ className }: { className?: string }) {
  return (
    <section
      aria-label='Pengaturan SPKLU'
      className={cn(
        'bg-card border-border-default flex flex-col gap-4 rounded-2xl border p-4',
        className
      )}
    >
      <StepTitle n={1}>Pilih jenis SPKLU</StepTitle>
      <TypeCards />
      <div className='bg-border-default h-px' />
      <StepTitle n={2}>Atur jumlah mesin</StepTitle>
      <MachineSteppers />
      <div className='bg-border-default h-px' />
      <StepTitle n={3}>Asumsi hitungan</StepTitle>
      <Assumptions />
    </section>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className='text-text-primary flex items-center gap-2 text-sm leading-5 font-semibold'>
      <span className='bg-brand-blue-600 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs leading-4 font-semibold text-white'>
        {n}
      </span>
      {children}
    </h2>
  );
}

// ---------- 1 · draggable type cards ----------

interface Ghost {
  id: number;
  type: StationType;
  width: number;
  originX: number;
  originY: number;
}

const DRAG_THRESHOLD = 4;

function TypeCards() {
  const { scenario, armedType, setArmedType, placeStation, mapRef, mapCenterWorld, setDropTarget } =
    useSimulasi();
  const reduce = useReducedMotion();
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const ghostSeq = useRef(0);
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);
  const gScale = useMotionValue(1);
  const gOpacity = useMotionValue(1);
  const drag = useRef<{
    id: number;
    type: StationType;
    startX: number;
    startY: number;
    rect: DOMRect;
    moved: boolean;
    over: boolean;
  } | null>(null);

  // Esc cancels "click the map to place"
  useEffect(() => {
    if (!armedType) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setArmedType(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [armedType, setArmedType]);

  const onPointerDown = (type: StationType) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current || e.button !== 0) return; // one pointer at a time
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      type,
      startX: e.clientX,
      startY: e.clientY,
      rect: e.currentTarget.getBoundingClientRect(),
      moved: false,
      over: false
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      d.moved = true;
      gScale.set(1);
      gOpacity.set(1);
      setArmedType(null);
      ghostSeq.current += 1;
      gx.stop();
      gy.stop();
      setGhost({
        id: ghostSeq.current,
        type: d.type,
        width: d.rect.width,
        originX: d.rect.left,
        originY: d.rect.top
      });
    }
    gx.set(d.rect.left + dx);
    gy.set(d.rect.top + dy);
    const over = mapRef.current?.clientToWorld(e.clientX, e.clientY) != null;
    if (over !== d.over) {
      d.over = over;
      setDropTarget(over ? d.type : null);
    }
  };

  const finish = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDropTarget(null);
    if (!d.moved) {
      if (!cancelled) setArmedType(armedType === d.type ? null : d.type);
      return;
    }
    const id = ghostSeq.current;
    // Only clear the ghost this gesture created (a new drag may have started meanwhile)
    const clear = () => setGhost((g) => (g?.id === id ? null : g));
    const world = cancelled ? null : mapRef.current?.clientToWorld(e.clientX, e.clientY);
    if (world) {
      placeStation(d.type, world, 'drop');
      // The station takes over from the ghost: shrink into the drop point and fade
      animate(gOpacity, 0, { duration: 0.15, ease: [0.23, 1, 0.32, 1] });
      animate(gScale, 0.9, { duration: 0.15, ease: [0.23, 1, 0.32, 1] }).then(clear);
      return;
    }
    // Missed the map: spring back to the card
    if (reduce) {
      clear();
      return;
    }
    const spring = { type: 'spring', duration: 0.45, bounce: 0.15 } as const;
    animate(gx, d.rect.left, spring);
    animate(gy, d.rect.top, spring).then(clear);
  };

  const onKeyDown = (type: StationType) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const center = mapCenterWorld();
    if (center) placeStation(type, center, 'keyboard');
  };

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-3' role='group' aria-label='Jenis SPKLU'>
        {STATION_TYPE_KEYS.map((type) => {
          const meta = STATION_TYPES[type];
          const Icon = Icons[meta.icon];
          const active = scenario.placed && scenario.type === type;
          const armed = armedType === type;
          const lifted = ghost?.type === type;
          const land = landNeed(meta.dc, meta.ac).m2;
          const machines =
            meta.dc && meta.ac
              ? `${meta.dc + meta.ac} mesin`
              : `${meta.dc || meta.ac} mesin ${meta.dc ? 'DC' : 'AC'}`;
          return (
            <div
              key={type}
              role='button'
              tabIndex={0}
              aria-pressed={armed}
              aria-label={`${meta.label}, ${machines}. Seret ke peta, klik lalu klik peta, atau tekan Enter untuk menaruh di tengah peta.`}
              onPointerDown={onPointerDown(type)}
              onPointerMove={onPointerMove}
              onPointerUp={(e) => finish(e, false)}
              onPointerCancel={(e) => finish(e, true)}
              onKeyDown={onKeyDown(type)}
              className={cn(
                'group/card flex cursor-grab touch-none items-center gap-3 rounded-xl border p-3 transition-[border-color,background-color,box-shadow,opacity,translate] duration-150 ease-(--ease-out) outline-none select-none active:cursor-grabbing',
                '[@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:shadow-md',
                'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3',
                active
                  ? 'border-primary bg-primary/5'
                  : 'border-border-default bg-card hover:bg-muted/50',
                armed && 'ring-primary/30 ring-3',
                lifted && 'opacity-40'
              )}
            >
              <span
                className={cn(
                  'inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150',
                  active ? 'bg-primary text-primary-foreground' : 'bg-muted text-text-secondary'
                )}
              >
                <Icon className='size-[18px]' />
              </span>
              <span className='min-w-0 flex-1 text-xs leading-4'>
                <span className='text-text-primary block font-semibold'>{meta.label}</span>
                {armed ? (
                  <span className='text-brand-blue-600 block font-medium'>
                    Klik lokasi di peta…
                  </span>
                ) : (
                  // On hover the details give way to what the card does
                  <span className='relative block'>
                    <span className='text-text-muted block transition-opacity duration-150 [@media(hover:hover)]:group-hover/card:opacity-0'>
                      {active
                        ? `Sedang di peta · ${scenario.dc + scenario.ac} mesin`
                        : `${machines} · ±${land} m²`}
                    </span>
                    <span className='text-brand-blue-600 absolute inset-0 flex items-center gap-1 font-medium opacity-0 transition-opacity duration-150 [@media(hover:hover)]:group-hover/card:opacity-100'>
                      Seret ke peta
                      <Icons.arrowRight className='size-3' />
                    </span>
                  </span>
                )}
              </span>
              <Icons.grip
                aria-hidden
                className='text-text-muted group-hover/card:text-text-secondary size-4 shrink-0 transition-colors'
              />
            </div>
          );
        })}
      </div>
      <p className='text-text-muted flex items-start gap-1.5 text-xs leading-4'>
        <Icons.info className='mt-px size-3.5 shrink-0' />
        <span>
          Seret kartu ke peta untuk menaruh SPKLU. Bisa juga klik kartu, lalu klik lokasinya di
          peta.
        </span>
      </p>

      {ghost &&
        createPortal(
          <motion.div
            aria-hidden
            className='pointer-events-none fixed top-0 left-0 z-[60]'
            style={{ x: gx, y: gy, width: ghost.width, scale: gScale, opacity: gOpacity }}
          >
            <div className='bg-card border-primary flex -rotate-2 items-center gap-3 rounded-xl border p-3 shadow-xl'>
              <span className='bg-primary text-primary-foreground inline-flex size-8 items-center justify-center rounded-lg'>
                {(() => {
                  const Icon = Icons[STATION_TYPES[ghost.type].icon];
                  return <Icon className='size-[18px]' />;
                })()}
              </span>
              <span className='text-text-primary flex-1 text-xs leading-4 font-semibold'>
                {STATION_TYPES[ghost.type].label}
              </span>
              <Icons.grip className='text-text-muted size-4' />
            </div>
          </motion.div>,
          document.body
        )}
    </div>
  );
}

// ---------- 2 · machine steppers ----------

function MachineSteppers() {
  const { scenario, setMachines } = useSimulasi();
  const { dc, ac } = scenario;
  const kw = installedKw(dc, ac);
  const hint = ratioHint(dc, ac);
  return (
    <div className='flex flex-col gap-4'>
      <Stepper
        label='DC 50 kW'
        hint='pengisian ±40 menit'
        value={dc}
        min={LIMITS.dc.min}
        max={LIMITS.dc.max}
        minTotalReached={dc + ac <= 1}
        onChange={(v, source) => setMachines('dc', v, source)}
      />
      <Stepper
        label='AC 22 kW'
        hint='pengisian ±3 jam'
        value={ac}
        min={LIMITS.ac.min}
        max={LIMITS.ac.max}
        minTotalReached={dc + ac <= 1}
        onChange={(v, source) => setMachines('ac', v, source)}
      />
      <div className='bg-bg-subtle flex flex-col gap-0.5 rounded-[10px] p-2.5 text-xs leading-4'>
        <p className='text-text-primary font-semibold'>
          Total <AnimatedNumber value={kw} /> kW · {dc + ac} mesin
        </p>
        <p
          aria-live='polite'
          className={cn(
            'transition-colors duration-200',
            hint.ok ? 'text-status-ok-text' : 'text-status-warn-text'
          )}
        >
          {hint.text}
        </p>
      </div>
    </div>
  );
}

interface StepperProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  /** At least one machine must stay. */
  minTotalReached: boolean;
  onChange: (value: number, source: 'pointer' | 'keyboard') => void;
}

function Stepper({ label, hint, value, min, max, minTotalReached, onChange }: StepperProps) {
  const canDec = value > min && !minTotalReached;
  const canInc = value < max;
  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowUp: value + 1,
      ArrowRight: value + 1,
      ArrowDown: value - 1,
      ArrowLeft: value - 1,
      Home: minTotalReached ? value : min,
      End: max
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const next = Math.min(max, Math.max(min, map[e.key]));
    if (next < value && !canDec) return;
    onChange(next, 'keyboard');
  };
  return (
    <div className='flex items-center gap-2'>
      <div className='min-w-0 flex-1 text-xs leading-4'>
        <p className='text-text-primary font-semibold'>{label}</p>
        <p className='text-text-muted'>{hint}</p>
      </div>
      <div className='flex items-center gap-1'>
        <StepButton
          label={`Kurangi ${label}`}
          disabled={!canDec}
          onClick={(e) => onChange(value - 1, e.detail === 0 ? 'keyboard' : 'pointer')}
        >
          <Icons.minus />
        </StepButton>
        <span
          role='spinbutton'
          tabIndex={0}
          aria-label={`Jumlah ${label}`}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          onKeyDown={onKeyDown}
          className='text-text-primary focus-visible:ring-ring/50 min-w-7 rounded-md text-center text-sm leading-7 font-semibold tabular-nums outline-none focus-visible:ring-3'
        >
          {value}
        </span>
        <StepButton
          label={`Tambah ${label}`}
          disabled={!canInc}
          onClick={(e) => onChange(value + 1, e.detail === 0 ? 'keyboard' : 'pointer')}
        >
          <Icons.add />
        </StepButton>
      </div>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children
}: {
  label: string;
  disabled: boolean;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type='button'
      variant='outline'
      size='icon-sm'
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

// ---------- 3 · assumptions ----------

function Assumptions() {
  const { scenario, result } = useSimulasi();
  const { data } = useSpark();
  const rows: [string, React.ReactNode][] = [
    [
      scenario.investOverride === null ? 'Investasi' : 'Investasi (manual)',
      <AnimatedNumber
        key='invest'
        value={result.investBillion}
        format={(v) => formatRupiahBillion(v)}
      />
    ],
    ['Margin', formatMargin(scenario.marginRp)],
    [
      'Biaya operasi',
      <span key='opex'>
        Rp <AnimatedNumber value={result.opexMillion} /> jt/thn
      </span>
    ],
    ['Data', data.dataDate]
  ];
  return (
    <div className='flex flex-col gap-4'>
      <dl className='flex flex-col gap-4 text-xs leading-4'>
        {rows.map(([k, v]) => (
          <div key={k} className='flex items-start gap-2'>
            <dt className='text-text-secondary flex-1'>{k}</dt>
            <dd className='text-text-primary font-semibold whitespace-nowrap'>{v}</dd>
          </div>
        ))}
      </dl>
      <AssumptionPopover />
    </div>
  );
}

const pick = (v: number | readonly number[]) => (Array.isArray(v) ? v[0] : (v as number));

function AssumptionPopover() {
  const { scenario, result, preview, commit } = useSimulasi();
  // Undo point for the current slider gesture
  const gestureStart = useRef<Scenario | null>(null);
  const auto = estimateInvestBillion(scenario.dc, scenario.ac, result.feeder.meters);

  const live = (next: Scenario) => {
    gestureStart.current ??= scenario;
    preview(next);
  };
  const done = (next: Scenario, label: string) => {
    commit(next, label, { from: gestureStart.current ?? scenario });
    gestureStart.current = null;
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant='ghost'
            className='text-brand-blue-700 hover:bg-brand-blue-50 hover:text-brand-blue-700 h-9 self-start rounded-lg px-3.5 text-sm font-semibold'
          />
        }
      >
        Ubah asumsi
        <Icons.sliders data-icon='inline-end' />
      </PopoverTrigger>
      <PopoverContent side='top' align='start' className='w-72 gap-4 p-4'>
        <div>
          <p className='text-text-primary text-sm leading-5 font-semibold'>Asumsi hitungan</p>
          <p className='text-text-muted text-xs leading-4'>
            Geser untuk melihat dampaknya ke balik modal.
          </p>
        </div>
        <div className='flex flex-col gap-2.5'>
          <div className='flex items-center justify-between text-xs leading-4'>
            <span className='text-text-secondary'>Margin per kWh</span>
            <span className='text-text-primary font-semibold tabular-nums'>
              {formatMargin(scenario.marginRp)}
            </span>
          </div>
          <Slider
            aria-label='Margin per kWh'
            value={[scenario.marginRp]}
            min={MARGIN_RANGE.min}
            max={MARGIN_RANGE.max}
            step={MARGIN_RANGE.step}
            onValueChange={(v) => live({ ...scenario, marginRp: pick(v) })}
            onValueCommitted={(v) =>
              done(
                { ...scenario, marginRp: pick(v) },
                `setelah margin diubah ke ${formatMargin(pick(v))}`
              )
            }
          />
        </div>
        <div className='flex flex-col gap-2.5'>
          <div className='flex items-center justify-between text-xs leading-4'>
            <span className='text-text-secondary'>Investasi</span>
            <span className='text-text-primary font-semibold tabular-nums'>
              {formatRupiahBillion(result.investBillion)}
            </span>
          </div>
          <Slider
            aria-label='Investasi'
            value={[result.investBillion]}
            min={INVEST_RANGE.min}
            max={INVEST_RANGE.max}
            step={INVEST_RANGE.step}
            onValueChange={(v) => live({ ...scenario, investOverride: pick(v) })}
            onValueCommitted={(v) =>
              done(
                { ...scenario, investOverride: pick(v) },
                `setelah investasi diubah ke ${formatRupiahBillion(pick(v))}`
              )
            }
          />
          <p className='text-text-muted text-xs leading-4'>
            {scenario.investOverride === null ? (
              <>Dihitung dari mesin, lahan, dan jarak ke penyulang.</>
            ) : (
              <>
                Perkiraan otomatis {formatRupiahBillion(auto)}.{' '}
                <button
                  type='button'
                  className='text-brand-blue-600 font-semibold underline-offset-2 hover:underline'
                  onClick={() =>
                    commit(
                      { ...scenario, investOverride: null },
                      'setelah investasi dihitung otomatis'
                    )
                  }
                >
                  Pakai otomatis
                </button>
              </>
            )}
          </p>
        </div>
        <p className='text-text-muted border-border-default border-t pt-3 text-xs leading-4'>
          Biaya operasi Rp {formatNumber(opexMillion(scenario.dc, scenario.ac))} jt/thn mengikuti
          jumlah mesin.
        </p>
      </PopoverContent>
    </Popover>
  );
}
