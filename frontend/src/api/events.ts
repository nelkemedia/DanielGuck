import { api } from './client';
import type { CalendarEvent } from '../types';

export const eventsApi = {
  list: (params: { start?: string; end?: string; plant_id?: number }) => {
    const qs = new URLSearchParams();
    if (params.start) qs.set('start', params.start);
    if (params.end) qs.set('end', params.end);
    if (params.plant_id) qs.set('plant_id', String(params.plant_id));
    return api.get<CalendarEvent[]>(`/events?${qs.toString()}`);
  },
  complete: (id: number) => api.patch<CalendarEvent>(`/events/${id}/complete`),
  skip: (id: number) => api.patch<CalendarEvent>(`/events/${id}/skip`),
  reschedule: (id: number, date: string) => api.patch<CalendarEvent>(`/events/${id}/reschedule`, { date }),
};
