import { api } from './client';
import type { CareReminder } from '../types';

export const remindersApi = {
  list: (plantId?: number) =>
    api.get<CareReminder[]>(`/reminders${plantId ? `?plant_id=${plantId}` : ''}`),
  create: (data: Partial<CareReminder>) => api.post<CareReminder>('/reminders', data),
  update: (id: number, data: Partial<CareReminder>) => api.put<CareReminder>(`/reminders/${id}`, data),
  remove: (id: number) => api.delete<void>(`/reminders/${id}`),
};
