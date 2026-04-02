import { Router, Request, Response } from 'express';
import getDb from '../db/database';
import type { PlantSpecies } from '../db/schema';

const router = Router();

// GET /api/species
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const q = req.query.q as string | undefined;
  let rows: PlantSpecies[];
  if (q) {
    rows = db.prepare(
      "SELECT * FROM plant_species WHERE common_name LIKE ? OR scientific_name LIKE ? ORDER BY common_name"
    ).all(`%${q}%`, `%${q}%`) as PlantSpecies[];
  } else {
    rows = db.prepare("SELECT * FROM plant_species ORDER BY common_name").all() as PlantSpecies[];
  }
  res.json(rows);
});

// GET /api/species/:id
router.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const row = db.prepare("SELECT * FROM plant_species WHERE id = ?").get(req.params.id) as PlantSpecies | undefined;
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// POST /api/species
router.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const {
    common_name, scientific_name, description, watering_frequency_days,
    fertilization_frequency_days, sunlight, image_url, external_id, external_source
  } = req.body;

  if (!common_name) return res.status(400).json({ error: 'common_name is required' });

  const result = db.prepare(`
    INSERT INTO plant_species
      (common_name, scientific_name, description, watering_frequency_days,
       fertilization_frequency_days, sunlight, image_url, external_id, external_source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    common_name, scientific_name ?? null, description ?? null,
    watering_frequency_days ?? null, fertilization_frequency_days ?? null,
    sunlight ?? null, image_url ?? null, external_id ?? null, external_source ?? null
  );

  const created = db.prepare("SELECT * FROM plant_species WHERE id = ?").get(result.lastInsertRowid) as PlantSpecies;
  res.status(201).json(created);
});

// PUT /api/species/:id
router.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM plant_species WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const {
    common_name, scientific_name, description, watering_frequency_days,
    fertilization_frequency_days, sunlight, image_url
  } = req.body;

  db.prepare(`
    UPDATE plant_species SET
      common_name = COALESCE(?, common_name),
      scientific_name = ?,
      description = ?,
      watering_frequency_days = ?,
      fertilization_frequency_days = ?,
      sunlight = ?,
      image_url = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    common_name ?? null, scientific_name ?? null, description ?? null,
    watering_frequency_days ?? null, fertilization_frequency_days ?? null,
    sunlight ?? null, image_url ?? null, req.params.id
  );

  const updated = db.prepare("SELECT * FROM plant_species WHERE id = ?").get(req.params.id) as PlantSpecies;
  res.json(updated);
});

// DELETE /api/species/:id
router.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare("SELECT id FROM plant_species WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare("DELETE FROM plant_species WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

export default router;
