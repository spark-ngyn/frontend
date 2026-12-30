'use client';

import { useMemo, useState } from 'react';
import { feedersIn } from '../lib/dataset';
import { feederStatus } from '../lib/grid';
import { useSpark } from '../store';
import type { GridStatus, Region } from '../types';
import { DailyLoadChart } from './daily-load-chart';
import { FeederList } from './feeder-list';
import { InfoBanner } from './info-banner';
import { byLoad } from './lib';
import { NetworkMap } from './network-map';
import { StatusTiles } from './status-tiles';

/** 05 · Jaringan & beban penyulang, per UP3 area: switching area starts fresh there. */
export function JaringanView() {
  const { area } = useSpark();
  return <AreaJaringanView key={area.id} region={area} />;
}

/** One selected feeder drives the map, list and chart. */
function AreaJaringanView({ region }: { region: Region }) {
  const { data } = useSpark();
  const all = useMemo(() => byLoad(feedersIn(data, region.id)), [data, region.id]);
  // Opens on a feeder close to its limit: the second fullest
  const [selectedId, setSelectedId] = useState(() => (all[1] ?? all[0]).id);
  const [filter, setFilter] = useState<GridStatus | null>(null);
  const [bannerOpen, setBannerOpen] = useState(true);

  const feeders = filter ? all.filter((f) => feederStatus(f.loadPct) === filter) : all;
  const selected = all.find((f) => f.id === selectedId) ?? all[0];

  const changeFilter = (next: GridStatus | null) => {
    setFilter(next);
    // Keep the selection visible: jump to the fullest feeder in the band if it was filtered out
    if (next && feederStatus(selected.loadPct) !== next) {
      const first = all.find((f) => feederStatus(f.loadPct) === next);
      if (first) setSelectedId(first.id);
    }
  };

  return (
    <div className='flex flex-col'>
      <InfoBanner open={bannerOpen} onOpenChange={setBannerOpen} />
      <StatusTiles feeders={all} filter={filter} onFilterChange={changeFilter} />

      <div className='grid gap-4 xl:grid-cols-[minmax(0,692fr)_minmax(0,420fr)]'>
        <div className='flex min-w-0 flex-col gap-4'>
          <NetworkMap
            region={region}
            selectedId={selected.id}
            onSelect={setSelectedId}
            filter={filter}
            className='h-[420px] sm:h-[500px]'
          />
          <DailyLoadChart feeder={selected} />
        </div>
        <FeederList
          feeders={feeders}
          selectedId={selected.id}
          onSelect={setSelectedId}
          filtered={filter !== null}
          className='min-w-0'
        />
      </div>
    </div>
  );
}
