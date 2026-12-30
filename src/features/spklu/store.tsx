'use client';

// State shared across SPARK screens: the dataset, the user's scoring weights and the UP3 area
// in view.
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { toast } from 'sonner';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { spkluMutations, spkluQueries } from './api/queries';
import { buildSparkData, type SparkData } from './lib/dataset';
import { DEFAULT_WEIGHTS, rankCandidates, weightsEqual } from './lib/scoring';
import type { InvestKey, MarketKey, Region, ScoredCandidate, Weights } from './types';

/** Wait for a slider to rest before saving. */
const SAVE_WEIGHTS_MS = 600;

/** How much of "Pulau Jawa › provinsi › UP3" is highlighted in the header. */
export type RegionLevel = 'java' | 'province' | 'unit';

interface SparkState {
  data: SparkData;
  weights: Weights;
  setMarketWeight: (key: MarketKey, value: number) => void;
  setInvestWeight: (key: InvestKey, value: number) => void;
  resetWeights: () => void;
  isDefaultWeights: boolean;
  /** Candidates of the current area, best first. */
  ranked: ScoredCandidate[];
  /** UP3 area the detail screens show. */
  area: Region;
  level: RegionLevel;
  setLevel: (level: RegionLevel) => void;
  /** Switch to a UP3 area by id. */
  openArea: (id: string, level?: RegionLevel) => void;
  refreshing: boolean;
  refreshData: () => Promise<void>;
}

const SparkContext = createContext<SparkState | null>(null);

export function SparkProvider({ children }: { children: React.ReactNode }) {
  const dataset = useSuspenseQuery(spkluQueries.dataset());
  const data = useMemo(() => buildSparkData(dataset.data), [dataset.data]);

  const { weights, setMarketWeight, setInvestWeight, resetWeights } = useWeights();

  const [areaId, setAreaId] = useState(data.regions[0].id);
  const [level, setLevel] = useState<RegionLevel>('unit');
  const area = data.regions.find((r) => r.id === areaId) ?? data.regions[0];
  const openArea = useCallback((id: string, next: RegionLevel = 'unit') => {
    setAreaId(id);
    setLevel(next);
  }, []);

  const { refetch, isFetching: refreshing } = dataset;
  const refreshData = useCallback(async () => {
    const result = await refetch();
    if (result.isError) toast.error('Data gagal diperbarui', { description: 'Coba lagi nanti.' });
    else toast.success('Data sudah yang terbaru');
  }, [refetch]);

  const ranked = useMemo(
    () =>
      rankCandidates(
        data.candidates.filter((c) => c.region === area.id),
        weights
      ),
    [data, area.id, weights]
  );

  const value = useMemo<SparkState>(
    () => ({
      data,
      weights,
      setMarketWeight,
      setInvestWeight,
      resetWeights,
      isDefaultWeights: weightsEqual(weights, DEFAULT_WEIGHTS),
      ranked,
      area,
      level,
      setLevel,
      openArea,
      refreshing,
      refreshData
    }),
    [
      data,
      weights,
      setMarketWeight,
      setInvestWeight,
      resetWeights,
      ranked,
      area,
      level,
      openArea,
      refreshing,
      refreshData
    ]
  );

  return <SparkContext.Provider value={value}>{children}</SparkContext.Provider>;
}

/** Scoring weights: change instantly on screen, saved to the user's account once they rest. */
function useWeights() {
  const { data: saved } = useSuspenseQuery(spkluQueries.weights());
  const [weights, setWeights] = useState<Weights>(() => saved ?? DEFAULT_WEIGHTS);
  const { mutate } = useMutation({
    ...spkluMutations.saveWeights(),
    onError: () =>
      toast.error('Bobot belum tersimpan', {
        description: 'Peringkat tetap memakai bobot ini sampai halaman ditutup.'
      })
  });
  const save = useDebouncedCallback(mutate, SAVE_WEIGHTS_MS);

  const lastSaved = useRef(weights);
  useEffect(() => {
    if (lastSaved.current === weights) return;
    lastSaved.current = weights;
    save(weights);
  }, [weights, save]);

  const setMarketWeight = useCallback((key: MarketKey, value: number) => {
    setWeights((w) => ({ ...w, market: { ...w.market, [key]: value } }));
  }, []);
  const setInvestWeight = useCallback((key: InvestKey, value: number) => {
    setWeights((w) => ({ ...w, invest: { ...w.invest, [key]: value } }));
  }, []);
  const resetWeights = useCallback(() => setWeights(DEFAULT_WEIGHTS), []);

  return { weights, setMarketWeight, setInvestWeight, resetWeights };
}

export function useSpark() {
  const ctx = useContext(SparkContext);
  if (!ctx) throw new Error('useSpark must be used inside <SparkProvider>');
  return ctx;
}
