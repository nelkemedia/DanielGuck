import { CalendarView } from '@/components/calendar/CalendarView';

export function Calendar() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kalender</h1>
        <p className="text-muted-foreground text-sm">Klicke auf ein Ereignis, um es als erledigt zu markieren</p>
      </div>
      <CalendarView />
    </div>
  );
}
