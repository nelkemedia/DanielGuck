import { Router, Request, Response } from 'express';
import { format } from 'date-fns';
import getDb from '../db/database';
import { generateEventsForReminder, regenerateFutureEvents, expandLookahead } from '../services/reminderService';
import type { CareReminder } from '../db/schema';

const router = Router();

// GET /api/reminders?plant_id=
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const plant_id = req.query.plant_id as string | undefined;
  let rows: CareReminder[];
  if (plant_id) {
    rows = db.prepare(
      'SELECT * FROM care_reminders WHERE inventory_plant_id = ? ORDER BY care_type'
    ).all(plant_id) as CareReminder[];
  } else {
    rows = db.prepare(`
      SELECT cr.*, ip.nickname AS plant_nickname
      FROM care_reminders cr
      JOIN inventory_plants ip ON cr.inventory_plant_id = ip.id
      WHERE ip.is_active = 1
      ORDER BY ip.nickname, cr.care_type
    `).all() as CareReminder[];
  }
  res.json(rows);
});

// GET /api/reminders/:id
router.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(req.params.id) as CareReminder | undefined;
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// POST /api/reminders
router.post('/', (req: Request, res: Response) => {
  const db = getDb();
  const {
    inventory_plant_id, care_type, custom_label,
    frequency_unit, frequency_value, start_date, end_date, notes
  } = req.body;

  if (!inventory_plant_id || !care_type || !frequency_unit || !frequency_value || !start_date) {
    return res.status(400).json({ error: 'Required fields missing' });
  }

  const result = db.prepare(`
    INSERT INTO care_reminders
      (inventory_plant_id, care_type, custom_label, frequency_unit, frequency_value, start_date, end_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    inventory_plant_id, care_type, custom_label ?? null,
    frequency_unit, frequency_value, start_date, end_date ?? null, notes ?? null
  );

  const reminder = db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(result.lastInsertRowid) as CareReminder;

  // Generate events for the next 90 days
  const windowStart = new Date();
  const { addDays } = require('date-fns');
  const windowEnd = addDays(windowStart, 90);
  generateEventsForReminder(reminder, windowStart, windowEnd);

  res.status(201).json(reminder);
});

// PUT /api/reminders/:id
router.put('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(req.params.id) as CareReminder | undefined;
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const {
    care_type, custom_label, frequency_unit, frequency_value,
    start_date, end_date, notes, is_active
  } = req.body;

  db.prepare(`
    UPDATE care_reminders SET
      care_type = COALESCE(?, care_type),
      custom_label = ?,
      frequency_unit = COALESCE(?, frequency_unit),
      frequency_value = COALESCE(?, frequency_value),
      start_date = COALESCE(?, start_date),
      end_date = ?,
      notes = ?,
      is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    care_type ?? null, custom_label ?? null,
    frequency_unit ?? null, frequency_value ?? null,
    start_date ?? null, end_date ?? null, notes ?? null,
    is_active ?? null, req.params.id
  );

  // Regenerate future events
  regenerateFutureEvents(Number(req.params.id));

  const updated = db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(req.params.id) as CareReminder;
  res.json(updated);
});

// DELETE /api/reminders/:id
router.delete('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM care_reminders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  // Cascade deletes care_events via FK
  db.prepare('DELETE FROM care_reminders WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

// POST /api/reminders/generate - manually trigger lookahead expansion
router.post('/generate', (_req: Request, res: Response) => {
  expandLookahead();
  res.json({ success: true, message: 'Events regenerated' });
});

export default router;
