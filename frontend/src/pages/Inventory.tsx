import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, LayoutGrid, List, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlantCard } from '@/components/plants/PlantCard';
import { inventoryApi } from '@/api/inventory';

export function Inventory() {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: plants = [], isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: inventoryApi.list,
  });

  const filtered = plants.filter(
    (p) =>
      p.nickname.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase()) ||
      p.species?.common_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mein Bestand</h1>
          <p className="text-muted-foreground text-sm">{plants.length} Pflanzen</p>
        </div>
        <Button asChild>
          <Link to="/plants/new" className="gap-1.5">
            <Plus className="h-4 w-4" />
            Pflanze hinzufügen
          </Link>
        </Button>
      </div>

      {/* Search + View Toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Suchen…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
          size="icon"
          onClick={() => setViewMode('grid')}
        >
          <LayoutGrid className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === 'list' ? 'secondary' : 'ghost'}
          size="icon"
          onClick={() => setViewMode('list')}
        >
          <List className="h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4' : 'space-y-3'}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-muted h-52 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Leaf className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">
            {search ? `Keine Pflanze gefunden für „${search}".` : 'Noch keine Pflanzen hinzugefügt.'}
          </p>
          {!search && (
            <Button asChild className="mt-4">
              <Link to="/plants/new">Erste Pflanze hinzufügen</Link>
            </Button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((plant) => (
            <PlantCard key={plant.id} plant={plant} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((plant) => (
            <Link key={plant.id} to={`/plants/${plant.id}`}>
              <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden shrink-0">
                  {plant.image_url ? (
                    <img src={plant.image_url} alt={plant.nickname} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-lg">🌿</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{plant.nickname}</p>
                  <p className="text-sm text-muted-foreground truncate">
                    {plant.species?.common_name ?? 'Unbekannte Art'}
                    {plant.location && ` · ${plant.location}`}
                  </p>
                </div>
                {plant.overdue_count > 0 && (
                  <span className="text-xs text-destructive font-medium shrink-0">
                    {plant.overdue_count} überfällig
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
