export type CareType = 'watering' | 'fertilizing' | 'repotting' | 'pruning' | 'misting' | 'custom';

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

export const CARE_ICONS: Record<CareType, string> = {
  watering: '💧',
  fertilizing: '🌿',
  repotting: '🪴',
  pruning: '✂️',
  misting: '🌫️',
  custom: '📋',
};

export const SUNLIGHT_LABELS: Record<string, string> = {
  full_sun: 'Volle Sonne ☀️',
  partial: 'Halbschatten 🌤️',
  shade: 'Schatten 🌥️',
};

export const ALL_CARE_TYPES: CareType[] = ['watering', 'fertilizing', 'repotting', 'pruning', 'misting', 'custom'];
