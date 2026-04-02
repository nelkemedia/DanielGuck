import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Search, PenLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PlantForm } from '@/components/plants/PlantForm';
import { SpeciesSearch } from '@/components/plants/SpeciesSearch';
import { inventoryApi } from '@/api/inventory';
import { remindersApi } from '@/api/reminders';
import { toast } from '@/hooks/useToast';
import type { ExternalSpeciesResult, PlantSpecies } from '@/types';
import { format } from 'date-fns';

type Step = 'search' | 'form';

export function PlantNew() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>('search');
  const [selectedSpecies, setSelectedSpecies] = useState<(ExternalSpeciesResult & { imported_id?: number }) | null>(null);

  const createMutation = useMutation({
    mutationFn: inventoryApi.create,
    onSuccess: async (plant) => {
      // Create default reminders if species has frequency data
      const watDays = selectedSpecies?.watering_frequency_days;
      const fertDays = selectedSpecies?.fertilization_frequency_days;
      const today = format(new Date(), 'yyyy-MM-dd');

      const tasks = [];
      if (watDays) {
        tasks.push(remindersApi.create({
          inventory_plant_id: plant.id,
          care_type: 'watering',
          frequency_unit: 'days',
          frequency_value: watDays,
          start_date: today,
        }));
      }
      if (fertDays) {
        tasks.push(remindersApi.create({
          inventory_plant_id: plant.id,
          care_type: 'fertilizing',
          frequency_unit: 'days',
          frequency_value: fertDays,
          start_date: today,
        }));
      }
      await Promise.all(tasks);

      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast({ title: 'Pflanze hinzugefügt!', variant: 'success' });
      navigate(`/plants/${plant.id}`);
    },
    onError: (err) => {
      toast({ title: 'Fehler', description: err.message, variant: 'destructive' });
    },
  });

  const handleImport = (result: ExternalSpeciesResult & { imported_id?: number }) => {
    setSelectedSpecies(result);
    setStep('form');
  };

  const handleSubmit = async (formData: any) => {
    await createMutation.mutateAsync({
      ...formData,
      species_id: selectedSpecies?.imported_id ?? formData.species_id,
    });
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Neue Pflanze</h1>
          <p className="text-sm text-muted-foreground">
            {step === 'search' ? 'Schritt 1: Art auswählen' : 'Schritt 2: Details eingeben'}
          </p>
        </div>
      </div>

      {step === 'search' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground border rounded-lg p-3 bg-muted/40">
            <Search className="h-4 w-4 shrink-0" />
            <span>Suche nach einer Pflanzenart, um Pflegedaten automatisch zu laden.</span>
          </div>

          <SpeciesSearch onImport={handleImport} />

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">oder</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <Button variant="outline" className="w-full gap-2" onClick={() => setStep('form')}>
            <PenLine className="h-4 w-4" />
            Manuell eingeben
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {selectedSpecies && (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2" onClick={() => { setStep('search'); setSelectedSpecies(null); }}>
                <ArrowLeft className="h-3 w-3" />
                Andere Art wählen
              </Button>
            </div>
          )}
          <PlantForm
            speciesHint={selectedSpecies ? {
              common_name: selectedSpecies.common_name,
              scientific_name: selectedSpecies.scientific_name,
              image_url: selectedSpecies.image_url,
            } : undefined}
            initial={{
              nickname: selectedSpecies?.common_name ?? '',
              species_id: selectedSpecies?.imported_id,
            }}
            onSubmit={handleSubmit}
            onCancel={() => navigate(-1)}
            submitLabel="Pflanze hinzufügen"
          />
        </div>
      )}
    </div>
  );
}
