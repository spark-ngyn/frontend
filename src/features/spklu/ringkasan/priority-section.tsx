'use client';

import { useState } from 'react';
import { Panel } from '../components/panel';
import { useSpark } from '../store';
import type { Recommendation } from '../types';
import { GhostLink } from './ghost-link';
import { EvGrowthCard, PriorityList } from './priority-list';
import { MapLegend, PriorityMap } from './priority-map';

/** Map + ranked list share one selection: clicking either side highlights the other. */
export function PrioritySection() {
  const { data } = useSpark();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<Recommendation>>(new Set());

  const toggleRec = (rec: Recommendation) =>
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(rec)) next.delete(rec);
      else next.add(rec);
      return next;
    });

  return (
    <div className='grid gap-4 xl:grid-cols-[700fr_412fr]'>
      <Panel
        title='Peta prioritas Pulau Jawa'
        description='Warna = rekomendasi utama tiap provinsi · angka = skor kab/kota prioritas (0–100)'
        action={<GhostLink href='/dashboard/peta'>Buka peta</GhostLink>}
        className='flex flex-col'
      >
        <PriorityMap
          selectedId={selectedId}
          hoveredId={hoveredId}
          hidden={hidden}
          onHover={setHoveredId}
          onSelect={setSelectedId}
        />
        <div className='mt-4'>
          <MapLegend hidden={hidden} onToggle={toggleRec} />
        </div>
      </Panel>

      <Panel
        title={`${data.priorityAreas.length} kab/kota prioritas`}
        description='Skor gabungan daya tarik pasar & kesiapan investasi'
        action={<GhostLink href='/dashboard/peringkat'>Semua</GhostLink>}
        className='flex flex-col'
      >
        <div className='-mt-1 flex-1'>
          <PriorityList
            selectedId={selectedId}
            hoveredId={hoveredId}
            onHover={setHoveredId}
            onSelect={setSelectedId}
          />
        </div>
        <div className='mt-3'>
          <EvGrowthCard />
        </div>
      </Panel>
    </div>
  );
}
