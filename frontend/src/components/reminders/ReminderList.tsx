import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2, Plus, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ReminderForm } from './ReminderForm';
import { remindersApi } from '@/api/reminders';
import { CARE_COLORS, CARE_LABELS, CARE_ICONS } from '@/lib/constants';
import { toast } from '@/hooks/useToast';
import type { CareReminder } from '@/types';

interface Props {
  plantId: number;
}

const frequencyLabel = (r: CareReminder) => {
  const unit = r.frequency_unit === 'days' ? 'Tag' : r.frequency_unit === 'weeks' ? 'Woche' : 'Monat';
  const plural = r.frequency_value > 1 ? (r.frequency_unit === 'days' ? 'e' : 'n') : '';
  return `Alle ${r.frequency_value} ${unit}${plural}`;
};

export function ReminderList({ plantId }: Props) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CareReminder | null>(null);

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ['reminders', plantId],
    queryFn: () => remindersApi.list(plantId),
  });

  const createMutation = useMutation({
    mutationFn: remindersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', plantId] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ title: 'Erinnerung erstellt', variant: 'success' });
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CareReminder> }) =>
      remindersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', plantId] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast({ title: 'Erinnerung aktualisiert', variant: 'success' });
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: remindersApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', plantId] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ title: 'Erinnerung gelöscht' });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: number }) =>
      remindersApi.update(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders', plantId] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
    },
  });

  if (isLoading) return <div className="py-4 text-sm text-muted-foreground">Lade Erinnerungen…</div>;

  return (
    <div className="space-y-3">
      {reminders.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground py-2">Noch keine Erinnerungen konfiguriert.</p>
      )}

      {reminders.map((r) => {
        const color = CARE_COLORS[r.care_type];
        const label = r.care_type === 'custom' && r.custom_label ? r.custom_label : CARE_LABELS[r.care_type];
        return (
          <div
            key={r.id}
            className={`flex items-center gap-3 rounded-lg border p-3 transition-opacity ${!r.is_active ? 'opacity-50' : ''}`}
          >
            <div className="h-8 w-8 rounded-md flex items-center justify-center text-base shrink-0" style={{ backgroundColor: color + '22' }}>
              {CARE_ICONS[r.care_type]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{label}</p>
              <p className="text-xs text-muted-foreground">{frequencyLabel(r)}</p>
              {r.notes && <p className="text-xs text-muted-foreground italic truncate">{r.notes}</p>}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                title={r.is_active ? 'Deaktivieren' : 'Aktivieren'}
                onClick={() => toggleMutation.mutate({ id: r.id, is_active: r.is_active ? 0 : 1 })}
              >
                <Power className={`h-3.5 w-3.5 ${r.is_active ? 'text-primary' : 'text-muted-foreground'}`} />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(r)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => {
                  if (confirm('Erinnerung und alle zukünftigen Events löschen?')) {
                    deleteMutation.mutate(r.id);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        );
      })}

      {!showForm && (
        <Button variant="outline" size="sm" onClick={() => setShowForm(true)} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Erinnerung hinzufügen
        </Button>
      )}

      {showForm && (
        <div className="border rounded-lg p-4">
          <h4 className="font-medium text-sm mb-3">Neue Erinnerung</h4>
          <ReminderForm
            plantId={plantId}
            onSubmit={(data) => createMutation.mutateAsync(data).then(() => {})}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Erinnerung bearbeiten</DialogTitle>
          </DialogHeader>
          {editing && (
            <ReminderForm
              plantId={plantId}
              initial={editing}
              onSubmit={(data) => updateMutation.mutateAsync({ id: editing.id, data }).then(() => {})}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
