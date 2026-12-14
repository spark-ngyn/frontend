'use client';

import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MapHandle } from '../components/map-canvas';
import { EXISTING_STATIONS } from '../data/network';
import { CANDIDATES } from '../data/candidates';
import { regionFrame, regionView } from '../data/regions';
import { useSpark } from '../store';
import type { MapPoint } from '../types';
import { HEXES, inBounds, type Bounds } from './data';
import { LayerPanel, type VisibleStats } from './layer-panel';
import { usePeta } from './peta-context';
import { PetaMap } from './peta-map';
import type { Selection } from './selection-card';

type SelectionRef = { kind: Selection['kind']; id: string } | null;

/** Card width (304) + margin: fly so the pin lands left of the card. */
const CARD_CLEARANCE = 160;

interface PetaViewProps {
  /** Existing SPKLU (or candidate) id from the header search: fly there and open its card. */
  fokus?: string;
}

/** One map per UP3 area: switching area in the header starts a fresh view there. */
export function PetaView({ fokus }: PetaViewProps) {
  const { area, openArea } = useSpark();
  // A candidate from another area (header search): switch to its area first
  const target = fokus ? CANDIDATES.find((c) => c.id === fokus) : undefined;
  useEffect(() => {
    if (target && target.region !== area.id) openArea(target.region);
  }, [target, area.id, openArea]);
  return <AreaPetaView key={area.id} fokus={fokus} />;
}

function AreaPetaView({ fokus }: PetaViewProps) {
  const { ranked, area } = useSpark();
  const { setLayer, recFilter, compare, panelOpen } = usePeta();
  const reduce = useReducedMotion();
  const mapRef = useRef<MapHandle>(null);
  const zoom = useMotionValue(regionView(area).zoom);
  const mapBox = useRef<HTMLDivElement>(null);
  // Whole UP3 (the initial view) until the map reports its real bounds
  const [bounds, setBounds] = useState<Bounds>(() => regionFrame(area));
  const [selected, setSelected] = useState<SelectionRef>(null);

  // Resolve against the live ranking so a weight change updates the open card
  const selection = useMemo<Selection | null>(() => {
    if (!selected) return null;
    if (selected.kind === 'candidate') {
      const candidate = ranked.find((c) => c.id === selected.id);
      return candidate ? { kind: 'candidate', candidate } : null;
    }
    if (selected.kind === 'hex') {
      const hex = HEXES[Number(selected.id)];
      return hex ? { kind: 'hex', hex } : null;
    }
    const station = EXISTING_STATIONS.find((s) => s.id === selected.id);
    return station ? { kind: 'station', station } : null;
  }, [selected, ranked]);

  const flyTo = useCallback(
    (point: MapPoint) => {
      const k = Math.max(zoom.get(), 1.2);
      const wide = (mapBox.current?.clientWidth ?? 0) >= 640;
      mapRef.current?.flyTo({ x: point.x + (wide ? CARD_CLEARANCE / k : 0), y: point.y }, k);
    },
    [zoom]
  );

  const select = useCallback(
    (next: Selection | null) => {
      if (!next) {
        setSelected(null);
        return;
      }
      // A hexagon is clicked where it already is on screen: open its card, don't move
      if (next.kind === 'hex') {
        setSelected({ kind: 'hex', id: String(next.hex.id) });
        return;
      }
      const item = next.kind === 'candidate' ? next.candidate : next.station;
      setSelected({ kind: next.kind, id: item.id });
      flyTo(item.position);
    },
    [flyTo]
  );

  // ?fokus=<id> from the header search
  useEffect(() => {
    if (!fokus) return;
    const station = EXISTING_STATIONS.find((s) => s.id === fokus);
    if (station) {
      setLayer('existing', true);
      setSelected({ kind: 'station', id: station.id });
      flyTo(station.position);
      return;
    }
    const candidate = ranked.find((c) => c.id === fokus);
    if (candidate) {
      setLayer('candidates', true);
      setSelected({ kind: 'candidate', id: candidate.id });
      flyTo(candidate.position);
    }
    // only when the search target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fokus]);

  const stats = useMemo<VisibleStats>(() => {
    const ev = HEXES.reduce(
      (sum, h) => (inBounds(h, bounds) ? sum + (compare ? h.prevEv : h.ev) : sum),
      0
    );
    const stations = EXISTING_STATIONS.filter((s) => inBounds(s.position, bounds));
    const candidates = ranked.filter(
      (c) => recFilter[c.recommendation] && inBounds(c.position, bounds)
    );
    return {
      ev,
      stations: stations.length,
      machines: stations.reduce((sum, s) => sum + s.machines, 0),
      candidates: candidates.length,
      invest: candidates.filter((c) => c.recommendation === 'invest').length
    };
  }, [bounds, compare, ranked, recFilter]);

  return (
    <div className='flex flex-1 flex-col gap-4 lg:min-h-[640px] lg:flex-row'>
      <AnimatePresence initial={false}>
        {panelOpen && (
          <motion.div
            key='panel'
            className='relative order-2 lg:order-1 lg:w-80 lg:shrink-0'
            initial={{ opacity: 0, x: reduce ? 0 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{
              opacity: 0,
              x: reduce ? 0 : -12,
              transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] }
            }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <LayerPanel stats={stats} className='lg:absolute lg:inset-0' />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={mapBox}
        className='order-1 flex h-[560px] min-w-0 flex-1 flex-col lg:order-2 lg:h-auto'
      >
        <PetaMap
          candidates={ranked}
          selection={selection}
          onSelect={select}
          onBoundsChange={setBounds}
          mapRef={mapRef}
          zoom={zoom}
          className='flex-1'
        />
      </div>
    </div>
  );
}
