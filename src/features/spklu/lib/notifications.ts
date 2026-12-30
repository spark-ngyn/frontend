import type { Notification } from '../types';
import type { SparkData } from './dataset';
import { formatNumber } from './format';
import { SAFE_LOAD_PCT, feederHeadroomMw, feederStatus } from './grid';

/** Feeders this close under the safe line also get a notification. */
const NEAR_LIMIT_PCT = 5;

/** Feeders at or near the safe-load line, fullest first. */
export function buildNotifications(data: SparkData): Notification[] {
  return data.feeders
    .filter((f) => f.loadPct >= SAFE_LOAD_PCT - NEAR_LIMIT_PCT)
    .toSorted((a, b) => b.loadPct - a.loadPct)
    .map((f) => {
      const over = feederStatus(f.loadPct) === 'critical';
      const unit = data.regions.find((r) => r.id === f.region)?.unit ?? '';
      return {
        // New data makes a notification unread again
        id: `${f.id}:${f.loadPct}:${data.dataDate}`,
        title: over
          ? `Penyulang ${f.name} sudah ${f.loadPct}%`
          : `Penyulang ${f.name} mendekati batas`,
        body: over
          ? `${unit}. SPKLU baru di sini perlu jaringan tambahan dulu.`
          : `${unit}. Beban ${f.loadPct}%, sisa ${formatNumber(feederHeadroomMw(f), 1)} MW sebelum batas aman.`,
        time: `Data per ${data.dataDate}`,
        tone: over ? 'critical' : 'warn',
        href: '/dashboard/jaringan',
        region: f.region
      };
    });
}
