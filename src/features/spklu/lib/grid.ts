// Feeder load bands, shared by every screen that judges the grid.
import type { Feeder, GridStatus } from '../types';

export const SAFE_LOAD_PCT = 80;
const WARN_LOAD_PCT = 60;

export function feederStatus(loadPct: number): GridStatus {
  if (loadPct > SAFE_LOAD_PCT) return 'critical';
  if (loadPct >= WARN_LOAD_PCT) return 'warn';
  return 'ok';
}

/** MW left before the 80% safe line. */
export function feederHeadroomMw(f: Feeder) {
  return Math.max(0, ((SAFE_LOAD_PCT - f.loadPct) / 100) * f.capacityMw);
}
