import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Leaf, CalendarDays, AlertTriangle, CheckCircle2, Plus, ArrowRight, Droplets } from 'lucide-react';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { inventoryApi } from '@/api/inventory';
import { eventsApi } from '@/api/events';
import { CARE_COLORS, CARE_ICONS, CARE_LABELS } from '@/lib/constants';
import type { CareType } from '@/types';

export function Dashboard() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const in7 = format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd');

  const { data: plants = [] } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryApi.list,
  });

  const { data: upcomingEvents = [] } = useQuery({
    queryKey: ['calendar-events', today, in7],
    queryFn: () => eventsApi.list({ start: today, end: in7 }),
  });

  const overdueCount = plants.reduce((sum, p) => sum + p.overdue_count, 0);
  const todayEvents = upcomingEvents.filter((e) => isToday(parseISO(e.start)));
  const pendingToday = todayEvents.filter((e) => !e.extendedProps.completed && !e.extendedProps.skipped);

  const dateLabel = (dateStr: string) => {
    const d = parseISO(dateStr);
    if (isToday(d)) return 'Heute';
    if (isTomorrow(d)) return 'Morgen';
    return format(d, 'EEEE, d. MMM', { locale: de });
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Guten Tag! 🌱
          </h1>
          <p className="text-muted-foreground text-sm">
            {format(new Date(), "EEEE, d. MMMM yyyy", { locale: de })}
          </p>
        </div>
        <Button asChild size="sm">
          <Link to="/plants/new" className="gap-1.5">
            <Plus className="h-4 w-4" />
            Pflanze
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Leaf className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{plants.length}</p>
              <p className="text-xs text-muted-foreground">Pflanzen</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <CalendarDays className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingToday.length}</p>
              <p className="text-xs text-muted-foreground">Heute fällig</p>
            </div>
          </CardContent>
        </Card>

        <Card className={`${overdueCount > 0 ? 'border-red-200' : ''}`}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${overdueCount > 0 ? 'bg-red-50' : 'bg-muted'}`}>
              <AlertTriangle className={`h-5 w-5 ${overdueCount > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <p className="text-2xl font-bold">{overdueCount}</p>
              <p className="text-xs text-muted-foreground">Überfällig</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's tasks */}
      {pendingToday.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Heute zu tun</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/calendar" className="gap-1 text-xs">Kalender <ArrowRight className="h-3 w-3" /></Link>
            </Button>
          </div>
          <div className="space-y-2">
            {pendingToday.map((event) => {
              const color = CARE_COLORS[event.extendedProps.care_type as CareType];
              return (
                <div key={event.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <div className="h-8 w-8 rounded-md flex items-center justify-center text-base shrink-0" style={{ backgroundColor: color + '22' }}>
                    {CARE_ICONS[event.extendedProps.care_type as CareType]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{event.extendedProps.plant_nickname}</p>
                    <p className="text-xs text-muted-foreground">{event.extendedProps.care_label}</p>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/plants/${event.extendedProps.plant_id}`} className="text-xs">
                      Zur Pflanze
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming 7 days */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Nächste 7 Tage</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/calendar" className="gap-1 text-xs">Alle anzeigen <ArrowRight className="h-3 w-3" /></Link>
          </Button>
        </div>

        {upcomingEvents.filter((e) => !e.extendedProps.completed && !e.extendedProps.skipped).length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm border rounded-xl">
            <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-400" />
            Alles erledigt für diese Woche 🎉
          </div>
        ) : (
          <div className="space-y-1.5">
            {upcomingEvents
              .filter((e) => !e.extendedProps.completed && !e.extendedProps.skipped)
              .slice(0, 10)
              .map((event) => {
                const color = CARE_COLORS[event.extendedProps.care_type as CareType];
                return (
                  <div key={event.id} className="flex items-center gap-3 text-sm border-b pb-1.5 last:border-0">
                    <span className="text-lg">{CARE_ICONS[event.extendedProps.care_type as CareType]}</span>
                    <span className="flex-1 truncate">
                      <span className="font-medium">{event.extendedProps.plant_nickname}</span>
                      <span className="text-muted-foreground"> – {event.extendedProps.care_label}</span>
                    </span>
                    <span className="text-xs text-muted-foreground shrink-0">{dateLabel(event.start)}</span>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Plants with overdue */}
      {overdueCount > 0 && (
        <div>
          <h2 className="font-semibold mb-3 text-destructive flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Überfällige Pflege
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {plants.filter((p) => p.overdue_count > 0).map((plant) => (
              <Link key={plant.id} to={`/plants/${plant.id}`}>
                <Card className="border-red-200 hover:shadow-sm transition-shadow">
                  <CardContent className="p-3 flex items-center gap-2">
                    <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden shrink-0">
                      {plant.image_url ? (
                        <img src={plant.image_url} alt={plant.nickname} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-lg">🌿</div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{plant.nickname}</p>
                      <Badge variant="destructive" className="text-xs mt-0.5">
                        {plant.overdue_count}×
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
