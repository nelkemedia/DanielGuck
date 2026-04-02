import type { CareEvent, CareType } from '../db/schema';

export const CARE_COLORS: Record<CareType, string> = {
  watering: '#3B82F6',
  fertilizing: '#10B981',
  repotting: '#F59E0B',
  pruning: '#8B5CF6',
  misting: '#06B6D4',
  custom: '#6B7280',
};

export const CARE_LABELS: Record<CareType, string> = {
  watering: 'Gießen',
  fertilizing: 'Düngen',
  repotting: 'Umtopfen',
  pruning: 'Schneiden',
  misting: 'Besprühen',
  custom: 'Sonstiges',
};

export interface FullCalendarEvent {
  id: string;
  title: string;
  start: string;
  allDay: boolean;
  color: string;
  classNames: string[];
  extendedProps: {
    care_event_id: number;
    care_type: CareType;
    care_label: string;
    plant_id: number;
    plant_nickname: string;
    reminder_id: number;
    completed: boolean;
    skipped: boolean;
    notes: string | null;
  };
}

export interface RawEventRow extends CareEvent {
  care_type: CareType;
  custom_label: string | null;
  plant_nickname: string;
}

export function toFullCalendarEvent(row: RawEventRow): FullCalendarEvent {
  const careType = row.care_type as CareType;
  const color = CARE_COLORS[careType] ?? CARE_COLORS.custom;
  const careLabel = careType === 'custom' && row.custom_label
    ? row.custom_label
    : CARE_LABELS[careType] ?? 'Pflege';

  const isCompleted = !!row.completed_at;
  const isSkipped = !!row.skipped;

  return {
    id: `event-${row.id}`,
    title: `${row.plant_nickname} – ${careLabel}`,
    start: row.scheduled_date,
    allDay: true,
    color: isCompleted || isSkipped ? '#9CA3AF' : color,
    classNames: [
      `event-${careType}`,
      isCompleted ? 'event-completed' : '',
      isSkipped ? 'event-skipped' : '',
    ].filter(Boolean),
    extendedProps: {
      care_event_id: row.id,
      care_type: careType,
      care_label: careLabel,
      plant_id: row.inventory_plant_id,
      plant_nickname: row.plant_nickname,
      reminder_id: row.reminder_id,
      completed: isCompleted,
      skipped: isSkipped,
      notes: row.notes,
    },
  };
}
