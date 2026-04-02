import { api } from './client';
import type { ExternalSpeciesResult, PlantSpecies } from '../types';

export const externalApi = {
  search: (q: string, source = 'perenual') =>
    api.get<{ source: string; results: ExternalSpeciesResult[] }>(
      `/external/search?q=${encodeURIComponent(q)}&source=${source}`
    ),
  import: (data: ExternalSpeciesResult) =>
    api.post<PlantSpecies>('/external/import', { ...data }),
};
