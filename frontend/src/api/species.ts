import { api } from './client';
import type { PlantSpecies } from '../types';

export const speciesApi = {
  list: (q?: string) => api.get<PlantSpecies[]>(`/species${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  get: (id: number) => api.get<PlantSpecies>(`/species/${id}`),
  create: (data: Partial<PlantSpecies>) => api.post<PlantSpecies>('/species', data),
  update: (id: number, data: Partial<PlantSpecies>) => api.put<PlantSpecies>(`/species/${id}`, data),
  remove: (id: number) => api.delete<void>(`/species/${id}`),
};
