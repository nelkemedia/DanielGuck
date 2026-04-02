import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Bell, ExternalLink } from 'lucide-react';
import { remindersApi } from '@/api/reminders';
import { CARE_COLORS, CARE_ICONS, CARE_LABELS } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import type { CareReminder } from '@/types';

function frequencyLabel(r: CareReminder) {
  const unit = { days: 'Tag', weeks: 'Woche', months: 'Monat' }[r.frequency_unit];
  const plural = r.frequency_value > 1 ? (r.frequency_unit === 'days' ? 'e' : 'n') : '';
  return `Alle ${r.frequency_value} ${unit}${plural}`;
}

export function Reminders() {
  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['all-reminders'],
    queryFn: () => remindersApi.list(),
  });

  // Group by plant
  const byPlant = reminders.reduce<Record<string, { name: string; id: number; items: CareReminder[] }>>((acc, r) => {
    const key = String(r.inventory_plant_id);
    if (!acc[key]) acc[key] = { name: (r as any).plant_nickname ?? 'Pflanze', id: r.inventory_plant_id, items: [] };
    acc[key].items.push(r);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Erinnerungen</h1>
        <p className="text-muted-foreground text-sm">{reminders.length} aktive Regeln</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}</div>
      ) : Object.keys(byPlant).length === 0 ? (
        <div className="text-center py-16">
          <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">Noch keine Erinnerungen konfiguriert.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Öffne eine Pflanze und füge im Tab „Pflegeplan" Erinnerungen hinzu.
          </p>
        </div>
      ) : (
        Object.values(byPlant).map(({ name, id, items }) => (
          <div key={id} className="border rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-b">
              <p className="font-semibold">{name}</p>
              <Link to={`/plants/${id}`} className="text-xs text-primary flex items-center gap-1 hover:underline">
                Bearbeiten <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y">
              {items.map((r) => {
                const color = CARE_COLORS[r.care_type];
                const label = r.care_type === 'custom' && r.custom_label ? r.custom_label : CARE_LABELS[r.care_type];
                return (
                  <div key={r.id} className={`flex items-center gap-3 px-4 py-3 ${!r.is_active ? 'opacity-40' : ''}`}>
                    <div className="h-8 w-8 rounded-md flex items-center justify-center text-base shrink-0" style={{ backgroundColor: color + '22' }}>
                      {CARE_ICONS[r.care_type]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{label}</p>
                      <p className="text-xs text-muted-foreground">{frequencyLabel(r)}</p>
                    </div>
                    <Badge variant={r.is_active ? 'secondary' : 'outline'}>
                      {r.is_active ? 'Aktiv' : 'Inaktiv'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
