'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import { DEFAULT_PERIOD, PERIODS, summarize, type Period, type PeriodSummary } from './data';

interface PeriodContextValue {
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
  const [periodId, setPeriodId] = useState(DEFAULT_PERIOD.id);
  const value = useMemo(() => {
    const period = PERIODS.find((p) => p.id === periodId) ?? DEFAULT_PERIOD;
    return { period, setPeriodId, summary: summarize(period) };
  }, [periodId]);

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function useRingkasanPeriod() {
  const context = useContext(PeriodContext);
  if (!context) throw new Error('useRingkasanPeriod must be used inside RingkasanPeriodProvider');
  return context;
}
