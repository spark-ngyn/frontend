import 'server-only';
import { cache } from 'react';
import { backendFetch } from '@/lib/backend';
import type { Weights } from '../types';
import type { Dataset, ScenarioInput, ScenarioRow } from './types';

/** Cached per request: the layout, a page and its metadata may all ask for it. */
export const getDataset = cache(() => backendFetch<Dataset>('/api/spklu/dataset'));

/** The user's own weights, or null while they use the defaults. */
export const getWeights = () => backendFetch<Weights | null>('/api/spklu/weights');
export const saveWeights = (weights: Weights) =>
  backendFetch<Weights>('/api/spklu/weights', { method: 'PUT', body: JSON.stringify(weights) });
export const resetWeights = () => backendFetch<null>('/api/spklu/weights', { method: 'DELETE' });

export const getScenarios = () => backendFetch<ScenarioRow[]>('/api/spklu/scenarios');
export const createScenario = (scenario: ScenarioInput) =>
  backendFetch<ScenarioRow>('/api/spklu/scenarios', {
    method: 'POST',
    body: JSON.stringify(scenario)
  });
export const deleteScenario = (id: string) =>
  backendFetch<null>(`/api/spklu/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' });
