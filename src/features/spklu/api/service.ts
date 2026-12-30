import { apiClient } from '@/lib/api-client';
import type { Weights } from '../types';
import type { Dataset, ScenarioInput, ScenarioRow } from './types';

export const getDataset = () => apiClient<Dataset>('/spklu/dataset');

export const getWeights = () => apiClient<Weights | null>('/spklu/weights');
export const saveWeights = (weights: Weights) =>
  apiClient<Weights>('/spklu/weights', { method: 'PUT', body: JSON.stringify(weights) });
export const resetWeights = () => apiClient<null>('/spklu/weights', { method: 'DELETE' });

export const getScenarios = () => apiClient<ScenarioRow[]>('/spklu/scenarios');
export const createScenario = (scenario: ScenarioInput) =>
  apiClient<ScenarioRow>('/spklu/scenarios', { method: 'POST', body: JSON.stringify(scenario) });
export const deleteScenario = (id: string) =>
  apiClient<null>(`/spklu/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' });
