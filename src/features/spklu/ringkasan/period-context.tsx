'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { useSpark } from '../store';
import { buildPeriods, summarize, type Period, type PeriodSummary } from './data';

interface PeriodContextValue {
  /** Longest first; the first one is the default. */
  periods: Period[];
  period: Period;
  setPeriodId: (id: string) => void;
  summary: PeriodSummary;
}

const PeriodContext = createContext<PeriodContextValue | null>(null);

/**
 * Shares the selected reporting period between the header picker (rendered by PageContainer)
 * and the page body, which sit in different parts of the tree.
 */
export function RingkasanPeriodProvider({ children }: { children: React.ReactNode }) {
  const { data } = useSpark();
  const [periodId, setPeriodId] = useState<string | null>(null);
  const periods = useMemo(() => buildPeriods(data.metrics), [data.metrics]);
  const value = useMemo(() => {
    const period = periods.find((p) => p.id === periodId) ?? periods[0];
    return { periods, period, setPeriodId, summary: summarize(data.metrics, period) };
  }, [data.metrics, periods, periodId]);

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function useRingkasanPeriod() {
  const context = useContext(PeriodContext);
  if (!context) throw new Error('useRingkasanPeriod must be used inside RingkasanPeriodProvider');
  return context;
}
