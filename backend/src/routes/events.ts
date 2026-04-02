import { Router, Request, Response } from 'express';
import { format } from 'date-fns';
import getDb from '../db/database';
import { toFullCalendarEvent } from '../services/calendarService';
import type { RawEventRow } from '../services/calendarService';

const router = Router();

// GET /api/events?start=&end=&plant_id=
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const { start, end, plant_id } = req.query as Record<string, string | undefined>;

  let query = `
    SELECT
      ce.*,
      cr.care_type,
      cr.custom_label,
      ip.nickname AS plant_nickname
    FROM care_events ce
    JOIN care_reminders cr ON ce.reminder_id = cr.id
    JOIN inventory_plants ip ON ce.inventory_plant_id = ip.id
    WHERE ip.is_active = 1
  `;
  const params: (string | number)[] = [];

  if (start) { query += ' AND ce.scheduled_date >= ?'; params.push(start); }
  if (end) { query += ' AND ce.scheduled_date <= ?'; params.push(end); }
  if (plant_id) { query += ' AND ce.inventory_plant_id = ?'; params.push(plant_id); }

  query += ' ORDER BY ce.scheduled_date';

  const rows = db.prepare(query).all(...params) as RawEventRow[];
  res.json(rows.map(toFullCalendarEvent));
});

// PATCH /api/events/:id/complete
router.patch('/:id/complete', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM care_events WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.prepare(`
    UPDATE care_events
    SET completed_at = datetime('now'), skipped = 0
    WHERE id = ?
  `).run(req.params.id);

  const updated = db.prepare(`
    SELECT ce.*, cr.care_type, cr.custom_label, ip.nickname AS plant_nickname
    FROM care_events ce
    JOIN care_reminders cr ON ce.reminder_id = cr.id
    JOIN inventory_plants ip ON ce.inventory_plant_id = ip.id
    WHERE ce.id = ?
  `).get(req.params.id) as RawEventRow;

  res.json(toFullCalendarEvent(updated));
});

// PATCH /api/events/:id/skip
router.patch('/:id/skip', (req: Request, res: Response) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM care_events WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.prepare(`
    UPDATE care_events SET skipped = 1, completed_at = NULL WHERE id = ?
  `).run(req.params.id);

  const updated = db.prepare(`
    SELECT ce.*, cr.care_type, cr.custom_label, ip.nickname AS plant_nickname
    FROM care_events ce
    JOIN care_reminders cr ON ce.reminder_id = cr.id
    JOIN inventory_plants ip ON ce.inventory_plant_id = ip.id
    WHERE ce.id = ?
  `).get(req.params.id) as RawEventRow;

  res.json(toFullCalendarEvent(updated));
});

// PATCH /api/events/:id/reschedule
router.patch('/:id/reschedule', (req: Request, res: Response) => {
  const db = getDb();
  const { date } = req.body as { date: string };
  if (!date) return res.status(400).json({ error: 'date is required' });

  const existing = db.prepare('SELECT id FROM care_events WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  db.prepare('UPDATE care_events SET scheduled_date = ? WHERE id = ?').run(date, req.params.id);

  const updated = db.prepare(`
    SELECT ce.*, cr.care_type, cr.custom_label, ip.nickname AS plant_nickname
    FROM care_events ce
    JOIN care_reminders cr ON ce.reminder_id = cr.id
    JOIN inventory_plants ip ON ce.inventory_plant_id = ip.id
    WHERE ce.id = ?
  `).get(req.params.id) as RawEventRow;

  res.json(toFullCalendarEvent(updated));
});

export default router;
