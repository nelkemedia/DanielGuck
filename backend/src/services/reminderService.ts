import { addDays, addWeeks, addMonths, parseISO, format, isAfter, isBefore, isEqual } from 'date-fns';
import getDb from '../db/database';
import type { CareReminder } from '../db/schema';

const LOOKAHEAD_DAYS = 90;

export function generateEventsForReminder(
  reminder: CareReminder,
  windowStart: Date,
  windowEnd: Date
): void {
  const db = getDb();
  const anchor = parseISO(reminder.start_date);
  const endDate = reminder.end_date ? parseISO(reminder.end_date) : null;

  // Find first occurrence >= windowStart
  let current = anchor;
  if (isBefore(current, windowStart)) {
    // Step forward until we reach windowStart
    while (isBefore(current, windowStart)) {
      current = advanceDate(current, reminder.frequency_unit, reminder.frequency_value);
    }
  }

  const insertEvent = db.prepare(`
    INSERT OR IGNORE INTO care_events (reminder_id, inventory_plant_id, scheduled_date)
    VALUES (?, ?, ?)
  `);

  const insertMany = db.transaction(() => {
    while (
      (isBefore(current, windowEnd) || isEqual(current, windowEnd)) &&
      (!endDate || isBefore(current, endDate) || isEqual(current, endDate))
    ) {
      if (isAfter(current, windowStart) || isEqual(current, windowStart)) {
        insertEvent.run(reminder.id, reminder.inventory_plant_id, format(current, 'yyyy-MM-dd'));
      }
      current = advanceDate(current, reminder.frequency_unit, reminder.frequency_value);
    }
  });

  insertMany();
}

function advanceDate(date: Date, unit: 'days' | 'weeks' | 'months', value: number): Date {
  switch (unit) {
    case 'days':
      return addDays(date, value);
    case 'weeks':
      return addWeeks(date, value);
    case 'months':
      return addMonths(date, value);
  }
}

export function regenerateFutureEvents(reminderId: number): void {
  const db = getDb();
  const today = format(new Date(), 'yyyy-MM-dd');

  // Delete all uncompleted future events for this reminder
  db.prepare(`
    DELETE FROM care_events
    WHERE reminder_id = ?
      AND scheduled_date >= ?
      AND completed_at IS NULL
      AND skipped = 0
  `).run(reminderId, today);

  const reminder = db.prepare('SELECT * FROM care_reminders WHERE id = ?').get(reminderId) as CareReminder | undefined;
  if (!reminder || !reminder.is_active) return;

  const windowStart = new Date();
  const windowEnd = addDays(windowStart, LOOKAHEAD_DAYS);
  generateEventsForReminder(reminder, windowStart, windowEnd);
}

export function expandLookahead(): void {
  const db = getDb();
  const reminders = db.prepare(
    'SELECT * FROM care_reminders WHERE is_active = 1'
  ).all() as CareReminder[];

  const windowEnd = addDays(new Date(), LOOKAHEAD_DAYS);

  for (const reminder of reminders) {
    // Find the last existing event for this reminder
    const lastEvent = db.prepare(`
      SELECT MAX(scheduled_date) as last_date
      FROM care_events
      WHERE reminder_id = ?
    `).get(reminder.id) as { last_date: string | null };

    let windowStart: Date;
    if (lastEvent.last_date) {
      // Start generating from the day after the last existing event
      windowStart = addDays(parseISO(lastEvent.last_date), 1);
    } else {
      windowStart = new Date();
    }

    if (isBefore(windowStart, windowEnd)) {
      generateEventsForReminder(reminder, windowStart, windowEnd);
    }
  }
}
