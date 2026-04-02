import { Router, Request, Response } from 'express';
import { format, addDays } from 'date-fns';
import getDb from '../db/database';
import type { InventoryPlant } from '../db/schema';

const router = Router();

// GET /api/inventory
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const today = format(new Date(), 'yyyy-MM-dd');

  const rows = db.prepare(`
    SELECT
      ip.*,
      ps.common_name AS species_common_name,
      ps.scientific_name AS species_scientific_name,
      ps.image_url AS species_image_url,
      ps.sunlight AS species_sunlight,
      ps.watering_frequency_days AS species_watering_days,
      ps.fertilization_frequency_days AS species_fertilization_days,
      (SELECT MIN(ce.scheduled_date)
       FROM care_events ce
       JOIN care_reminders cr ON ce.reminder_id = cr.id
       WHERE ce.inventory_plant_id = ip.id
         AND ce.scheduled_date >= ?
         AND ce.completed_at IS NULL
         AND ce.skipped = 0
         AND cr.care_type = 'watering') AS next_watering,
      (SELECT COUNT(*) FROM care_reminders cr
       WHERE cr.inventory_plant_id = ip.id AND cr.is_active = 1) AS active_reminders_count,
      (SELECT COUNT(*) FROM care_events ce
       WHERE ce.inventory_plant_id = ip.id
         AND ce.scheduled_date < ?
         AND ce.completed_at IS NULL
         AND ce.skipped = 0) AS overdue_count
    FROM inventory_plants ip
    LEFT JOIN plant_species ps ON ip.species_id = ps.id
    WHERE ip.is_active = 1
    ORDER BY ip.nickname
  `).all(today, today) as (InventoryPlant & {
    species_common_name: string | null;
    species_scientific_name: string | null;
    species_image_url: string | null;
    species_sunlight: string | null;
    species_watering_days: number | null;
    species_fertilization_days: number | null;
    next_watering: string | null;
    active_reminders_count: number;
    overdue_count: number;
  })[];

  res.json(rows.map(row => ({
    id: row.id,
    nickname: row.nickname,
    location: row.location,
    acquired_date: row.acquired_date,
    notes: row.notes,
    image_url: row.image_url || row.species_image_url,
    species_id: row.species_id,
    species: row.species_id ? {
      id: row.species_id,
      common_name: row.species_common_name,
      scientific_name: row.species_scientific_name,
      image_url: row.species_image_url,
      sunlight: row.species_sunlight,
      watering_frequency_days: row.species_watering_days,
      fertilization_frequency_days: row.species_fertilization_days,
    } : null,
    next_watering: row.next_watering,
    active_reminders_count: row.active_reminders_count,
    overdue_count: row.overdue_count,
    created_at: row.created_at,
    updated_at: row.updated_at,
  })));
});

// GET /api/inventory/:id
router.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const today = format(new Date(), 'yyyy-MM-dd');

  const row = db.prepare(`
    SELECT
      ip.*,
      ps.common_name AS species_common_name,
      ps.scientific_name AS species_scientific_name,
      ps.description AS species_description,
      ps.image_url AS species_image_url,
      ps.sunlight AS species_sunlight,
      ps.watering_frequency_days AS species_watering_days,
      ps.fertilization_frequency_days AS species_fertilization_days
    FROM inventory_plants ip
    LEFT JOIN plant_species ps ON ip.species_id = ps.id
    WHERE ip.id = ? AND ip.is_active = 1
  `).get(req.params.id) as any;

  if (!row) return res.status(404).json({ error: 'Not found' });

  const reminders = db.prepare(
    'SELECT * FROM care_reminders WHERE inventory_plant_id = ? ORDER BY care_type'
  ).all(req.params.id);

  res.json({
    ...row,
    image_url: row.image_url || row.species_image_url,
    species: row.species_id ? {
      id: row.species_id,
      common_name: row.species_common_name,
      scientific_name: row.species_scientific_name,
      description: row.species_description,
      image_url: row.species_image_url,
      sunlight: row.species_sunlight,
      watering_frequency_days: row.species_watering_days,
      fertilization_frequency_days: row.species_fertilization_days,
    } : null,
    reminders,
  });
});

// POST /api/inventory
router.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const { nickname, species_id, location, acquired_date, notes, image_url } = req.body;
  if (!nickname) return res.status(400).json({ error: 'nickname is required' });

  const result = db.prepare(`
    INSERT INTO inventory_plants (nickname, species_id, location, acquired_date, notes, image_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(nickname, species_id ?? null, location ?? null, acquired_date ?? null, notes ?? null, image_url ?? null);

  const created = db.prepare(`
    SELECT ip.*, ps.common_name AS species_common_name, ps.image_url AS species_image_url
    FROM inventory_plants ip LEFT JOIN plant_species ps ON ip.species_id = ps.id
    WHERE ip.id = ?
  `).get(result.lastInsertRowid) as any;

  res.status(201).json(created);
});

// PUT /api/inventory/:id
router.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM inventory_plants WHERE id = ? AND is_active = 1").get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const { nickname, species_id, location, acquired_date, notes, image_url } = req.body;

  db.prepare(`
    UPDATE inventory_plants SET
      nickname = COALESCE(?, nickname),
      species_id = ?,
      location = ?,
      acquired_date = ?,
      notes = ?,
      image_url = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(nickname ?? null, species_id ?? null, location ?? null, acquired_date ?? null, notes ?? null, image_url ?? null, req.params.id);

  const updated = db.prepare(`
    SELECT ip.*, ps.common_name AS species_common_name, ps.image_url AS species_image_url
    FROM inventory_plants ip LEFT JOIN plant_species ps ON ip.species_id = ps.id
    WHERE ip.id = ?
  `).get(req.params.id) as any;
  res.json(updated);
});

// DELETE /api/inventory/:id (soft delete)
router.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM inventory_plants WHERE id = ? AND is_active = 1").get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare("UPDATE inventory_plants SET is_active = 0, updated_at = datetime('now') WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

export default router;
