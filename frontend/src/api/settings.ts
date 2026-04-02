import { api } from './client';

export const settingsApi = {
  get: () => api.get<Record<string, string>>('/settings'),
  update: (data: Record<string, string>) => api.put<{ success: boolean }>('/settings', data),
};
