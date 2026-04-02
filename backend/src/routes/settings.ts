import { Router, Request, Response } from 'express';
import getDb from '../db/database';

const router = Router();

// GET /api/settings
router.get('/', (_req: Request, res: Response) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM app_settings').all() as { key: string; value: string }[];
  const settings: Record<string, string> = {};
  for (const row of rows) {
    // Mask API key for security
    if (row.key === 'perenual_api_key' && row.value) {
      settings[row.key] = row.value.slice(0, 4) + '****';
    } else {
      settings[row.key] = row.value;
    }
  }
  res.json(settings);
});

// PUT /api/settings
router.put('/', (req: Request, res: Response) => {
  const db = getDb();
  const updates = req.body as Record<string, string>;
  const update = db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)');
  const updateAll = db.transaction(() => {
    for (const [key, value] of Object.entries(updates)) {
      update.run(key, String(value));
    }
  });
  updateAll();
  res.json({ success: true });
});

export default router;
