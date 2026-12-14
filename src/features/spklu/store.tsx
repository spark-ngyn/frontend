'use client';

// Client state shared across SPARK screens: scoring weights, region scope and the
// "Perbarui data" refresh. Dummy data only; swap for React Query once the Go backend exists.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CANDIDATES } from './data/candidates';
import { REGION_TREE } from './data/network';
import { PILOT_REGION_ID, getRegion, regionByUnit, type Region } from './data/regions';
import { DEFAULT_WEIGHTS, rankCandidates, weightsEqual } from './lib/scoring';
import type { InvestKey, MarketKey, ScoredCandidate, Weights } from './types';

export interface RegionScope {
  /** 0 = province, 1 = city, 2 = UP3 */
  level: 0 | 1 | 2;
  city: string;
  unit: string;
}

interface SparkState {
  weights: Weights;
  setMarketWeight: (key: MarketKey, value: number) => void;
  setInvestWeight: (key: InvestKey, value: number) => void;
  resetWeights: () => void;
  isDefaultWeights: boolean;
  ranked: ScoredCandidate[];
  region: RegionScope;
  setRegion: (region: RegionScope) => void;
  /** UP3 area the detail screens show: the chosen UP3, or the last one with data. */
  area: Region;
  /** Jump to a UP3 area by id (e.g. opening a candidate from another area). */
  openArea: (id: string) => void;
  dataDate: string;
  refreshing: boolean;
  refreshData: () => Promise<void>;
}

const SparkContext = createContext<SparkState | null>(null);

export function SparkProvider({ children }: { children: React.ReactNode }) {
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);
  const [region, setRegionState] = useState<RegionScope>({
    level: 2,
    city: REGION_TREE.cities[0].name,
    unit: REGION_TREE.cities[0].units[0]
  });
  const [areaId, setAreaId] = useState(PILOT_REGION_ID);
  const area = getRegion(areaId);

  const setRegion = useCallback((next: RegionScope) => {
    setRegionState(next);
    const found = regionByUnit(next.unit);
    if (found) setAreaId(found.id);
  }, []);

  const openArea = useCallback((id: string) => {
    const target = getRegion(id);
    const city = REGION_TREE.cities.find((c) => c.units.includes(target.unit));
    setRegionState({ level: 2, city: city?.name ?? REGION_TREE.cities[0].name, unit: target.unit });
    setAreaId(target.id);
  }, []);
  const [dataDate, setDataDate] = useState('30 Nov 2026');
  const [refreshing, setRefreshing] = useState(false);

  const setMarketWeight = useCallback((key: MarketKey, value: number) => {
    setWeights((w) => ({ ...w, market: { ...w.market, [key]: value } }));
  }, []);

  const setInvestWeight = useCallback((key: InvestKey, value: number) => {
    setWeights((w) => ({ ...w, invest: { ...w.invest, [key]: value } }));
  }, []);

  const resetWeights = useCallback(() => setWeights(DEFAULT_WEIGHTS), []);

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1400));
    setDataDate('12 Des 2026');
    setRefreshing(false);
    toast.success('Data diperbarui', { description: 'Sumber: SIMSPKLU, Samsat, beban penyulang.' });
  }, []);

  const ranked = useMemo(
    () =>
      rankCandidates(
        CANDIDATES.filter((c) => c.region === areaId),
        weights
      ),
    [areaId, weights]
  );

  const value = useMemo<SparkState>(
    () => ({
      weights,
      setMarketWeight,
      setInvestWeight,
      resetWeights,
      isDefaultWeights: weightsEqual(weights, DEFAULT_WEIGHTS),
      ranked,
      region,
      setRegion,
      area,
      openArea,
      dataDate,
      refreshing,
      refreshData
    }),
    [
      weights,
      setMarketWeight,
      setInvestWeight,
      resetWeights,
      ranked,
      region,
      setRegion,
      area,
      openArea,
      dataDate,
      refreshing,
      refreshData
    ]
  );

  return <SparkContext.Provider value={value}>{children}</SparkContext.Provider>;
}

export function useSpark() {
  const ctx = useContext(SparkContext);
  if (!ctx) throw new Error('useSpark must be used inside <SparkProvider>');
  return ctx;
}
