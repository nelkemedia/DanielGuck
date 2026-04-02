export interface PlantSpecies {
  id: number;
  common_name: string;
  scientific_name: string | null;
  description: string | null;
  watering_frequency_days: number | null;
  fertilization_frequency_days: number | null;
  sunlight: 'full_sun' | 'partial' | 'shade' | null;
  image_url: string | null;
  external_id: string | null;
  external_source: 'perenual' | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryPlant {
  id: number;
  nickname: string;
  location: string | null;
  acquired_date: string | null;
  notes: string | null;
  image_url: string | null;
  species_id: number | null;
  species: {
    id: number;
    common_name: string;
    scientific_name: string | null;
    description: string | null;
    image_url: string | null;
    sunlight: string | null;
    watering_frequency_days: number | null;
    fertilization_frequency_days: number | null;
  } | null;
  next_watering: string | null;
  active_reminders_count: number;
  overdue_count: number;
  created_at: string;
  updated_at: string;
}

export type CareType = 'watering' | 'fertilizing' | 'repotting' | 'pruning' | 'misting' | 'custom';

export interface CareReminder {
  id: number;
  inventory_plant_id: number;
  care_type: CareType;
  custom_label: string | null;
  frequency_unit: 'days' | 'weeks' | 'months';
  frequency_value: number;
  start_date: string;
  end_date: string | null;
  notes: string | null;
  is_active: number;
  created_at: string;
  plant_nickname?: string;
}

export interface CalendarEvent {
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

export interface ExternalSpeciesResult {
  external_id: string;
  common_name: string;
  scientific_name: string | null;
  description: string | null;
  watering_frequency_days: number | null;
  fertilization_frequency_days: number | null;
  sunlight: string | null;
  image_url: string | null;
  source: 'perenual';
}
