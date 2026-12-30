import type { Utilization } from '../types';

/** Share of time the machines are charging, %: at or above is busy, below is idle. */
export const BUSY_PCT = 18;
export const IDLE_PCT = 5;

export function utilizationOf(utilPct: number): Utilization {
  if (utilPct >= BUSY_PCT) return 'padat';
  return utilPct < IDLE_PCT ? 'sepi' : 'normal';
}
