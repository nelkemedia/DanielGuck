CREATE TABLE IF NOT EXISTS plant_species (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  common_name TEXT NOT NULL,
  scientific_name TEXT,
  description TEXT,
  watering_frequency_days INTEGER,
  fertilization_frequency_days INTEGER,
  sunlight TEXT,
  image_url TEXT,
  external_id TEXT,
  external_source TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inventory_plants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  species_id INTEGER REFERENCES plant_species(id) ON DELETE SET NULL,
  nickname TEXT NOT NULL,
  location TEXT,
  acquired_date TEXT,
  notes TEXT,
  image_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS care_reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inventory_plant_id INTEGER NOT NULL REFERENCES inventory_plants(id) ON DELETE CASCADE,
  care_type TEXT NOT NULL,
  custom_label TEXT,
  frequency_unit TEXT NOT NULL,
  frequency_value INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS care_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reminder_id INTEGER NOT NULL REFERENCES care_reminders(id) ON DELETE CASCADE,
  inventory_plant_id INTEGER NOT NULL REFERENCES inventory_plants(id) ON DELETE CASCADE,
  scheduled_date TEXT NOT NULL,
  completed_at TEXT,
  skipped INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_care_events_date ON care_events(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_care_events_plant ON care_events(inventory_plant_id);
CREATE INDEX IF NOT EXISTS idx_care_events_reminder ON care_events(reminder_id);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO app_settings VALUES ('perenual_api_key', '');
INSERT OR IGNORE INTO app_settings VALUES ('default_lookahead_days', '90');
INSERT OR IGNORE INTO app_settings VALUES ('theme', 'light');
