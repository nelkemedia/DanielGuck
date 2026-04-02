import { Router, Request, Response } from 'express';
import getDb from '../db/database';
import { searchPerenual } from '../services/externalApiService';
import type { PlantSpecies } from '../db/schema';

const router = Router();

// GET /api/external/search?q=&source=perenual
router.get('/search', async (req: Request, res: Response) => {
  const { q, source = 'perenual' } = req.query as { q?: string; source?: string };
  if (!q || q.trim().length < 2) {
    return res.status(400).json({ error: 'q must be at least 2 characters' });
  }

  try {
    let results: Awaited<ReturnType<typeof searchPerenual>> = [];
    if (source === 'perenual') {
      results = await searchPerenual(q.trim());
    }
    res.json({ source, results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'External API error';
    res.status(502).json({ error: message });
  }
});

// POST /api/external/import
router.post('/import', (req: Request, res: Response) => {
  const db = getDb();
  const {
    source, external_id, common_name, scientific_name,
    description, watering_frequency_days, fertilization_frequency_days,
    sunlight, image_url
  } = req.body;

  if (!external_id || !common_name) {
    return res.status(400).json({ error: 'external_id and common_name are required' });
  }

  // Idempotent: check if already imported
  const existing = db.prepare(
    'SELECT * FROM plant_species WHERE external_id = ? AND external_source = ?'
  ).get(external_id, source) as PlantSpecies | undefined;

  if (existing) {
    return res.json(existing);
  }

  const result = db.prepare(`
    INSERT INTO plant_species
      (common_name, scientific_name, description, watering_frequency_days,
       fertilization_frequency_days, sunlight, image_url, external_id, external_source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    common_name, scientific_name ?? null, description ?? null,
    watering_frequency_days ?? null, fertilization_frequency_days ?? null,
    sunlight ?? null, image_url ?? null, external_id, source
  );

  const created = db.prepare('SELECT * FROM plant_species WHERE id = ?').get(result.lastInsertRowid) as PlantSpecies;
  res.status(201).json(created);
});

export default router;
