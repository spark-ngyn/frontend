import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { MonthlyMetric } from '../api/types';
import { buildPeriods, summarize } from './data';

const metric = (month: string, energy: number, units: number): MonthlyMetric => ({
  month,
  energy_mwh: energy,
  price_rp_per_kwh: 2500,
  util_pct: 10,
  units,
  locations: units,
  ev_cars: 1000,
  ev_growth_pct: null
});

const lastYear = Array.from({ length: 12 }, (_, i) =>
  metric(`2025-${String(i + 1).padStart(2, '0')}`, 100, 10 + i)
);

test('periods follow the latest month and never repeat', () => {
  const labels = (metrics: MonthlyMetric[]) => buildPeriods(metrics).map((p) => p.label);

  assert.deepEqual(labels([...lastYear, metric('2026-01', 200, 30)]), ['Jan 2026']);
  assert.deepEqual(labels(lastYear), [
    'Jan – Des 2025',
    'Jul – Des 2025',
    'Okt – Des 2025',
    'Jan – Jun 2025',
    'Des 2025'
  ]);
});

test('summary compares with the same months a year earlier', () => {
  const metrics = [...lastYear, metric('2026-01', 200, 30), metric('2026-02', 300, 35)];
  const summary = summarize(metrics, buildPeriods(metrics)[0]);

  assert.equal(summary.energyMillion, 0.5);
  assert.equal(summary.energyGrowthPct, 150);
  assert.equal(summary.growthMultiple, 2.5);
  assert.equal(summary.transactionBillion, 1.25);
  assert.equal(summary.unitsAdded, 35 - 21); // since December
});

test('growth is null, not infinite, without last year', () => {
  const summary = summarize(lastYear, buildPeriods(lastYear)[0]);

  assert.equal(summary.energyGrowthPct, null);
  assert.equal(summary.growthMultiple, null);
  assert.equal(summary.unitsAdded, null);
});
