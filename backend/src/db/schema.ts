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
  species_id: number | null;
  nickname: string;
  location: string | null;
  acquired_date: string | null;
  notes: string | null;
  image_url: string | null;
  is_active: number;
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
  updated_at: string;
}

export interface CareEvent {
  id: number;
  reminder_id: number;
  inventory_plant_id: number;
  scheduled_date: string;
  completed_at: string | null;
  skipped: number;
  notes: string | null;
  created_at: string;
}

export interface AppSetting {
  key: string;
  value: string;
}
