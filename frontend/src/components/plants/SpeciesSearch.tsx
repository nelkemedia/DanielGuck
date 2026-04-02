import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, Droplets, Sun, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { externalApi } from '@/api/external';
import type { ExternalSpeciesResult } from '@/types';

interface Props {
  onImport: (species: ExternalSpeciesResult & { imported_id?: number }) => void;
}

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function SpeciesSearch({ onImport }: Props) {
  const [query, setQuery] = useState('');
  const [importing, setImporting] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 400);

  const { data, isLoading, error } = useQuery({
    queryKey: ['species-search', debouncedQuery],
    queryFn: () => externalApi.search(debouncedQuery),
    enabled: debouncedQuery.trim().length >= 3,
    staleTime: 5 * 60 * 1000,
  });

  const handleImport = async (result: ExternalSpeciesResult) => {
    setImporting(result.external_id);
    try {
      const imported = await externalApi.import(result);
      onImport({ ...result, imported_id: imported.id });
    } finally {
      setImporting(null);
    }
  };

  const sunlightLabel: Record<string, string> = {
    full_sun: '☀️ Volle Sonne',
    partial: '🌤️ Halbschatten',
    shade: '🌥️ Schatten',
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Pflanzenart suchen (mind. 3 Zeichen)…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive">
          Suche fehlgeschlagen. Ist ein API-Schlüssel in den Einstellungen hinterlegt?
        </p>
      )}

      {data?.results && data.results.length > 0 && (
        <div className="border rounded-lg divide-y max-h-72 overflow-y-auto">
          {data.results.map((result) => (
            <div key={result.external_id} className="flex items-center gap-3 p-3 hover:bg-muted/50">
              {result.image_url ? (
                <img src={result.image_url} alt={result.common_name} className="h-12 w-12 rounded object-cover shrink-0" />
              ) : (
                <div className="h-12 w-12 rounded bg-muted shrink-0 flex items-center justify-center text-lg">🌿</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{result.common_name}</p>
                {result.scientific_name && (
                  <p className="text-xs text-muted-foreground italic truncate">{result.scientific_name}</p>
                )}
                <div className="flex items-center gap-3 mt-0.5">
                  {result.watering_frequency_days && (
                    <span className="text-xs text-blue-600 flex items-center gap-0.5">
                      <Droplets className="h-3 w-3" /> alle {result.watering_frequency_days}d
                    </span>
                  )}
                  {result.sunlight && (
                    <span className="text-xs text-muted-foreground">
                      {sunlightLabel[result.sunlight] ?? result.sunlight}
                    </span>
                  )}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleImport(result)}
                disabled={importing === result.external_id}
              >
                {importing === result.external_id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline ml-1">Verwenden</span>
              </Button>
            </div>
          ))}
        </div>
      )}

      {debouncedQuery.length >= 3 && data?.results?.length === 0 && !isLoading && (
        <p className="text-sm text-muted-foreground text-center py-2">
          Keine Ergebnisse für „{debouncedQuery}".
        </p>
      )}
    </div>
  );
}
