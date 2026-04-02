import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Settings as SettingsIcon, Key, RefreshCw } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { settingsApi } from '@/api/settings';
import { api } from '@/api/client';
import { toast } from '@/hooks/useToast';

export function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.get,
  });

  // A key is already stored if the backend returns a masked value (contains ****)
  const hasStoredKey = settings?.perenual_api_key?.includes('****') ?? false;

  const handleSaveApiKey = async () => {
    if (!apiKey.trim()) return;
    setSaving(true);
    try {
      await settingsApi.update({ perenual_api_key: apiKey.trim() });
      setApiKey('');
      toast({ title: 'API-Schlüssel gespeichert', variant: 'success' });
    } catch (err) {
      toast({ title: 'Fehler beim Speichern', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateEvents = async () => {
    try {
      await api.post('/reminders/generate', {});
      toast({ title: 'Kalender-Events aktualisiert', variant: 'success' });
    } catch {
      toast({ title: 'Fehler', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Einstellungen</h1>
        <p className="text-muted-foreground text-sm">App-Konfiguration</p>
      </div>

      {/* Perenual API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Key className="h-4 w-4" />
            Perenual API-Schlüssel
          </CardTitle>
          <CardDescription>
            Für die automatische Pflanzensuche. Kostenlos unter{' '}
            <a href="https://perenual.com/subscription-api-pricing" target="_blank" rel="noreferrer" className="underline text-primary">
              perenual.com
            </a>{' '}
            registrieren (100 Anfragen/Tag gratis).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {hasStoredKey && (
            <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">
              ✓ API-Schlüssel ist hinterlegt. Neuen Schlüssel eingeben um ihn zu ersetzen.
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="api-key">{hasStoredKey ? 'Neuer API-Schlüssel' : 'API-Schlüssel'}</Label>
            <Input
              id="api-key"
              type="password"
              placeholder="sk-…"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          <Button onClick={handleSaveApiKey} disabled={saving || !apiKey.trim()} size="sm">
            {saving ? 'Speichern…' : 'Speichern'}
          </Button>
        </CardContent>
      </Card>

      {/* Maintenance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <RefreshCw className="h-4 w-4" />
            Wartung
          </CardTitle>
          <CardDescription>
            Kalender-Events werden beim Server-Start automatisch aktualisiert.
            Hier kannst du sie manuell neu generieren.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" size="sm" onClick={handleRegenerateEvents} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Events neu generieren
          </Button>
        </CardContent>
      </Card>

      {/* Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SettingsIcon className="h-4 w-4" />
            Info
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-1">
          <p>Pflanzendatenbank v1.0.0</p>
          <p>Alle Daten werden lokal in einer SQLite-Datenbank gespeichert.</p>
          <p>Backend läuft auf Port 3001, Frontend auf Port 5173.</p>
        </CardContent>
      </Card>
    </div>
  );
}
