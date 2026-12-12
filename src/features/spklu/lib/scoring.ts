import type {
  Candidate,
  InvestKey,
  MarketKey,
  Recommendation,
  ScoredCandidate,
  Weights
} from '../types';

// Indicator 1–5 × weight; score per group 0–100; total = mean of the two groups.
// The 70 line splits the opportunity matrix (Figma "Matriks peluang").
export const SCORE_THRESHOLD = 70;

export const DEFAULT_WEIGHTS: Weights = {
  market: { demand: 40, gap: 30, access: 20, queue: 10 },
  invest: { economics: 40, grid: 30, land: 20, partner: 10 }
};

export const MARKET_LABELS: Record<MarketKey, string> = {
  demand: 'Potensi demand & mobilitas',
  gap: 'Celah pasokan SPKLU',
  access: 'Akses & karakter kawasan',
  queue: 'Bukti antrean di sekitar'
};

export const INVEST_LABELS: Record<InvestKey, string> = {
  economics: 'Keekonomian & arus kas',
  grid: 'Kesiapan jaringan PLN',
  land: 'Kesiapan lahan & izin',
  partner: 'Kesiapan mitra'
};

export const MARKET_KEYS = Object.keys(MARKET_LABELS) as MarketKey[];
export const INVEST_KEYS = Object.keys(INVEST_LABELS) as InvestKey[];

function groupScore<K extends string>(values: Record<K, number>, weights: Record<K, number>) {
  const keys = Object.keys(weights) as K[];
  const total = keys.reduce((sum, k) => sum + weights[k], 0) || 1;
  const weighted = keys.reduce((sum, k) => sum + (values[k] / 5) * 100 * weights[k], 0);
  return weighted / total;
}

export function recommend(market: number, invest: number, existing?: boolean): Recommendation {
  if (existing) return 'optimize';
  if (market >= SCORE_THRESHOLD && invest >= SCORE_THRESHOLD) return 'invest';
  if (market >= SCORE_THRESHOLD) return 'partnership';
  return 'explore';
}

export function scoreCandidate(c: Candidate, weights: Weights) {
  const marketScore = Math.round(groupScore(c.market, weights.market));
  const investScore = Math.round(groupScore(c.invest, weights.invest));
  return {
    marketScore,
    investScore,
    score: Math.round((marketScore + investScore) / 2),
    recommendation: recommend(marketScore, investScore, c.existing)
  };
}

/** Scores every candidate and ranks them, highest score first. */
export function rankCandidates(list: Candidate[], weights: Weights): ScoredCandidate[] {
  return list
    .map((c) => ({ ...c, ...scoreCandidate(c, weights), rank: 0 }))
    .toSorted((a, b) => b.score - a.score || b.marketScore - a.marketScore)
    .map((c, i) => ({ ...c, rank: i + 1 }));
}

export function weightsEqual(a: Weights, b: Weights) {
  return (
    MARKET_KEYS.every((k) => a.market[k] === b.market[k]) &&
    INVEST_KEYS.every((k) => a.invest[k] === b.invest[k])
  );
}
