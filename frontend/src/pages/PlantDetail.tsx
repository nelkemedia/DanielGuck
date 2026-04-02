import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Trash2, MapPin, CalendarDays, Sun, Droplets, Sprout } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PlantForm } from '@/components/plants/PlantForm';
import { ReminderList } from '@/components/reminders/ReminderList';
import { inventoryApi } from '@/api/inventory';
import { eventsApi } from '@/api/events';
import { SUNLIGHT_LABELS } from '@/lib/constants';
import { toast } from '@/hooks/useToast';

export function PlantDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const plantId = Number(id);

  const { data: plant, isLoading } = useQuery({
    queryKey: ['plant', plantId],
    queryFn: () => inventoryApi.get(plantId),
  });

  const { data: history = [] } = useQuery({
    queryKey: ['plant-events', plantId],
    queryFn: () => eventsApi.list({ plant_id: plantId }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: Parameters<typeof inventoryApi.update>[1]) => inventoryApi.update(plantId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plant', plantId] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ title: 'Pflanze aktualisiert', variant: 'success' });
      setEditOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => inventoryApi.remove(plantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ title: 'Pflanze entfernt' });
      navigate('/inventory');
    },
  });

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}</div>;
  }
  if (!plant) return <div className="text-center py-12 text-muted-foreground">Pflanze nicht gefunden.</div>;

  const imageUrl = plant.image_url;
  const species = plant.species;

  const completedEvents = history.filter((e) => e.extendedProps.completed);
  const skippedEvents = history.filter((e) => e.extendedProps.skipped);
  const pendingEvents = history.filter((e) => !e.extendedProps.completed && !e.extendedProps.skipped);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Back */}
      <Button variant="ghost" size="sm" className="gap-1.5 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4" />
        Zurück
      </Button>

      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden">
        <div className={`${imageUrl ? 'h-48 md:h-64' : 'h-32 bg-gradient-to-br from-primary/20 to-primary/5'}`}>
          {imageUrl && (
            <img src={imageUrl} alt={plant.nickname} className="w-full h-full object-cover" />
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5">
          <h1 className="text-2xl font-bold text-white">{plant.nickname}</h1>
          {species && <p className="text-white/70 text-sm italic">{species.common_name}</p>}
        </div>
        <div className="absolute top-3 right-3 flex gap-1.5">
          <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => setEditOpen(true)}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="destructive"
            className="h-8 w-8"
            onClick={() => {
              if (confirm(`"${plant.nickname}" wirklich entfernen?`)) deleteMutation.mutate();
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Quick info badges */}
      <div className="flex flex-wrap gap-2">
        {plant.location && (
          <Badge variant="secondary" className="gap-1.5">
            <MapPin className="h-3 w-3" />
            {plant.location}
          </Badge>
        )}
        {plant.acquired_date && (
          <Badge variant="secondary" className="gap-1.5">
            <CalendarDays className="h-3 w-3" />
            {format(parseISO(plant.acquired_date), 'd. MMM yyyy', { locale: de })}
          </Badge>
        )}
        {species?.sunlight && (
          <Badge variant="secondary">
            {SUNLIGHT_LABELS[species.sunlight] ?? species.sunlight}
          </Badge>
        )}
        {species?.watering_frequency_days && (
          <Badge variant="secondary" className="gap-1.5">
            <Droplets className="h-3 w-3" />
            Gießen alle {species.watering_frequency_days}d
          </Badge>
        )}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="care">
        <TabsList>
          <TabsTrigger value="care">Pflegeplan</TabsTrigger>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="history">Protokoll ({completedEvents.length + skippedEvents.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="care" className="mt-4">
          <ReminderList plantId={plantId} />
        </TabsContent>

        <TabsContent value="info" className="mt-4 space-y-4">
          {species?.description && (
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium mb-1">Beschreibung</p>
              <p className="text-sm text-muted-foreground">{species.description}</p>
            </div>
          )}
          {plant.notes && (
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium mb-1">Notizen</p>
              <p className="text-sm text-muted-foreground">{plant.notes}</p>
            </div>
          )}
          {species && (
            <div className="rounded-lg border p-4 space-y-2">
              <p className="text-sm font-medium">Artdaten</p>
              {species.scientific_name && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Wissenschaftlicher Name</span>
                  <span className="italic">{species.scientific_name}</span>
                </div>
              )}
              {species.sunlight && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Licht</span>
                  <span>{SUNLIGHT_LABELS[species.sunlight] ?? species.sunlight}</span>
                </div>
              )}
              {species.watering_frequency_days && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Gießintervall</span>
                  <span>Alle {species.watering_frequency_days} Tage</span>
                </div>
              )}
              {species.fertilization_frequency_days && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Düngeintervall</span>
                  <span>Alle {species.fertilization_frequency_days} Tage</span>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">Noch keine Ereignisse.</p>
          ) : (
            <div className="space-y-1.5">
              {[...history]
                .sort((a, b) => b.start.localeCompare(a.start))
                .slice(0, 50)
                .map((event) => (
                  <div key={event.id} className="flex items-center gap-3 text-sm py-1.5 border-b last:border-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      event.extendedProps.completed ? 'bg-green-100 text-green-700' :
                      event.extendedProps.skipped ? 'bg-muted text-muted-foreground line-through' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {event.extendedProps.completed ? '✓' : event.extendedProps.skipped ? '—' : '⏳'}
                    </span>
                    <span className="flex-1">{event.extendedProps.care_label}</span>
                    <span className="text-muted-foreground text-xs">
                      {format(parseISO(event.start), 'd. MMM', { locale: de })}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pflanze bearbeiten</DialogTitle>
          </DialogHeader>
          <PlantForm
            initial={plant}
            onSubmit={(data) => updateMutation.mutateAsync(data).then(() => {})}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
