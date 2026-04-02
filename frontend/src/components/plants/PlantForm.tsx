import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { InventoryPlant, PlantSpecies } from '@/types';

interface FormData {
  nickname: string;
  location: string;
  acquired_date: string;
  notes: string;
  image_url: string;
  species_id?: number;
}

interface Props {
  initial?: Partial<InventoryPlant>;
  speciesHint?: Partial<PlantSpecies>;
  onSubmit: (data: FormData & { species_id?: number }) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function PlantForm({ initial, speciesHint, onSubmit, onCancel, submitLabel = 'Speichern' }: Props) {
  const [form, setForm] = useState<FormData>({
    nickname: initial?.nickname ?? '',
    location: initial?.location ?? '',
    acquired_date: initial?.acquired_date ?? '',
    notes: initial?.notes ?? '',
    image_url: initial?.image_url ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nickname.trim()) { setError('Spitzname ist erforderlich'); return; }
    setLoading(true);
    setError('');
    try {
      await onSubmit({ ...form, species_id: initial?.species_id ?? undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {speciesHint && (
        <div className="rounded-lg border bg-secondary/50 p-3 flex items-center gap-3">
          {speciesHint.image_url && (
            <img src={speciesHint.image_url} alt={speciesHint.common_name} className="h-12 w-12 rounded object-cover" />
          )}
          <div>
            <p className="font-medium text-sm">{speciesHint.common_name}</p>
            {speciesHint.scientific_name && (
              <p className="text-xs text-muted-foreground italic">{speciesHint.scientific_name}</p>
            )}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="nickname">Spitzname *</Label>
        <Input
          id="nickname"
          placeholder="z.B. Fensterbank-Kaktus"
          value={form.nickname}
          onChange={set('nickname')}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="location">Standort</Label>
        <Input
          id="location"
          placeholder="z.B. Wohnzimmer, Balkon"
          value={form.location}
          onChange={set('location')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="acquired_date">Anschaffungsdatum</Label>
        <Input
          id="acquired_date"
          type="date"
          value={form.acquired_date}
          onChange={set('acquired_date')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="image_url">Foto-URL</Label>
        <Input
          id="image_url"
          type="url"
          placeholder="https://…"
          value={form.image_url}
          onChange={set('image_url')}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notizen</Label>
        <textarea
          id="notes"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Besonderheiten, Herkunft…"
          value={form.notes}
          onChange={set('notes')}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Abbrechen
          </Button>
        )}
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Speichern…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
