import { api } from './client';
import type { InventoryPlant } from '../types';

export const inventoryApi = {
  list: () => api.get<InventoryPlant[]>('/inventory'),
  get: (id: number) => api.get<InventoryPlant & { reminders: any[] }>(`/inventory/${id}`),
  create: (data: Partial<InventoryPlant>) => api.post<InventoryPlant>('/inventory', data),
  update: (id: number, data: Partial<InventoryPlant>) => api.put<InventoryPlant>(`/inventory/${id}`, data),
  remove: (id: number) => api.delete<void>(`/inventory/${id}`),
};
