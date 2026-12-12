'use client';

import { PalettePanel } from './palette-panel';
import { ResultPanel } from './result-panel';
import { SavedScenarios } from './saved-scenarios';
import { SimulasiMap } from './simulasi-map';

/**
 * Three columns at desktop (palette · map · results), palette + map side by side on tablets
 * with results underneath, one column on phones.
 */
export function SimulasiView() {
  return (
    <div className='flex flex-col gap-4'>
      <div className='grid gap-4 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_320px] min-[1400px]:grid-cols-[240px_minmax(0,1fr)_340px]'>
        <PalettePanel className='md:self-start' />
        <SimulasiMap className='h-[520px] md:sticky md:top-4 md:h-[calc(100dvh-12rem)] md:min-h-[560px] md:self-start' />
        <ResultPanel className='md:col-span-2 xl:col-span-1' />
      </div>
      <SavedScenarios />
    </div>
  );
}
