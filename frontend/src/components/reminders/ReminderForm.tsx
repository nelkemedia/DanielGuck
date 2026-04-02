import { useState } from 'react';
import { format } from 'date-fns';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CARE_LABELS, ALL_CARE_TYPES, type CareType } from '@/lib/constants';
import type { CareReminder } from '@/types';

interface Props {
  plantId: number;
  initial?: CareReminder;
  onSubmit: (data: Partial<CareReminder>) => Promise<void>;
  onCancel: () => void;
}

export function ReminderForm({ plantId, initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState({
    care_type: initial?.care_type ?? 'watering' as CareType,
    custom_label: initial?.custom_label ?? '',
    frequency_value: String(initial?.frequency_value ?? 7),
    frequency_unit: initial?.frequency_unit ?? 'days' as 'days' | 'weeks' | 'months',
    start_date: initial?.start_date ?? format(new Date(), 'yyyy-MM-dd'),
    end_date: initial?.end_date ?? '',
    notes: initial?.notes ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.frequency_value || Number(form.frequency_value) < 1) {
      setError('Intervall muss mindestens 1 sein');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSubmit({
        inventory_plant_id: plantId,
        care_type: form.care_type,
        custom_label: form.care_type === 'custom' ? form.custom_label : null,
        frequency_unit: form.frequency_unit,
        frequency_value: Number(form.frequency_value),
        start_date: form.start_date,
        end_date: form.end_date || null,
        notes: form.notes || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Pflegeart</Label>
        <Select value={form.care_type} onValueChange={(v) => setForm(p => ({ ...p, care_type: v as CareType }))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ALL_CARE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{CARE_LABELS[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {form.care_type === 'custom' && (
        <div className="space-y-1.5">
          <Label>Bezeichnung</Label>
          <Input
            placeholder="z.B. Schädlingsbehandlung"
            value={form.custom_label}
            onChange={(e) => setForm(p => ({ ...p, custom_label: e.target.value }))}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label>Intervall</Label>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 flex-1">
            <span className="text-sm text-muted-foreground whitespace-nowrap">Alle</span>
            <Input
              type="number"
              min="1"
              max="365"
              value={form.frequency_value}
              onChange={(e) => setForm(p => ({ ...p, frequency_value: e.target.value }))}
              className="w-20"
            />
          </div>
          <Select value={form.frequency_unit} onValueChange={(v) => setForm(p => ({ ...p, frequency_unit: v as typeof form.frequency_unit }))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="days">Tage</SelectItem>
              <SelectItem value="weeks">Wochen</SelectItem>
              <SelectItem value="months">Monate</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="start_date">Startdatum</Label>
          <Input
            id="start_date"
            type="date"
            value={form.start_date}
            onChange={(e) => setForm(p => ({ ...p, start_date: e.target.value }))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_date">Enddatum (optional)</Label>
          <Input
            id="end_date"
            type="date"
            value={form.end_date}
            onChange={(e) => setForm(p => ({ ...p, end_date: e.target.value }))}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notizen</Label>
        <Input
          id="notes"
          placeholder="z.B. Zimmertemperatur-Wasser"
          value={form.notes}
          onChange={(e) => setForm(p => ({ ...p, notes: e.target.value }))}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Abbrechen</Button>
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Speichern…' : initial ? 'Aktualisieren' : 'Hinzufügen'}
        </Button>
      </div>
    </form>
  );
}
