import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { DEFAULT_WEIGHTS, weightsEqual } from '../lib/scoring';
import type { Weights } from '../types';
import {
  createScenario,
  deleteScenario,
  getDataset,
  getScenarios,
  getWeights,
  resetWeights,
  saveWeights
} from './service';

export const spkluQueries = {
  // Monthly data: only refetched by "Perbarui data"
  dataset: () =>
    queryOptions({ queryKey: ['spklu', 'dataset'], queryFn: getDataset, staleTime: Infinity }),
  weights: () =>
    queryOptions({ queryKey: ['spklu', 'weights'], queryFn: getWeights, staleTime: Infinity }),
  scenarios: () => queryOptions({ queryKey: ['spklu', 'scenarios'], queryFn: getScenarios })
};

export const spkluMutations = {
  /** Default weights are stored as "no weights". Scoped, so quick changes are saved in order. */
  saveWeights: () =>
    mutationOptions({
      scope: { id: 'spklu-weights' },
      mutationFn: (weights: Weights) =>
        weightsEqual(weights, DEFAULT_WEIGHTS) ? resetWeights() : saveWeights(weights)
    }),
  createScenario: () => mutationOptions({ mutationFn: createScenario }),
  deleteScenario: () => mutationOptions({ mutationFn: deleteScenario })
};
