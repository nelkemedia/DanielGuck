import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Check, SkipForward, ExternalLink, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { eventsApi } from '@/api/events';
import { CARE_COLORS, CARE_ICONS } from '@/lib/constants';
import { toast } from '@/hooks/useToast';
import type { CalendarEvent, CareType } from '@/types';

interface Props {
  event: CalendarEvent | null;
  onClose: () => void;
}

export function EventPopover({ event, onClose }: Props) {
  const queryClient = useQueryClient();

  const completeMutation = useMutation({
    mutationFn: () => eventsApi.complete(event!.extendedProps.care_event_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ title: 'Als erledigt markiert ✓', variant: 'success' });
      onClose();
    },
  });

  const skipMutation = useMutation({
    mutationFn: () => eventsApi.skip(event!.extendedProps.care_event_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast({ title: 'Übersprungen' });
      onClose();
    },
  });

  if (!event) return null;

  const { care_type, care_label, plant_id, plant_nickname, completed, skipped, notes } = event.extendedProps;
  const color = CARE_COLORS[care_type as CareType];
  const icon = CARE_ICONS[care_type as CareType];
  const dateLabel = format(parseISO(event.start), 'EEEE, d. MMMM yyyy', { locale: de });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30" />
      <div className="relative bg-background rounded-xl shadow-xl border w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button onClick={onClose} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-lg flex items-center justify-center text-xl" style={{ backgroundColor: color + '22' }}>
            {icon}
          </div>
          <div>
            <p className="font-semibold">{care_label}</p>
            <p className="text-sm text-muted-foreground">{plant_nickname}</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4 capitalize">{dateLabel}</p>

        {notes && <p className="text-sm bg-muted rounded-md px-3 py-2 mb-4">{notes}</p>}

        {/* Status */}
        {(completed || skipped) && (
          <div className={`text-sm rounded-md px-3 py-2 mb-4 ${completed ? 'bg-green-50 text-green-700' : 'bg-muted text-muted-foreground line-through'}`}>
            {completed ? '✓ Erledigt' : '— Übersprungen'}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2">
          {!completed && !skipped && (
            <>
              <Button
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
                className="gap-2"
              >
                <Check className="h-4 w-4" />
                {completeMutation.isPending ? 'Wird gespeichert…' : 'Erledigt'}
              </Button>
              <Button
                variant="outline"
                onClick={() => skipMutation.mutate()}
                disabled={skipMutation.isPending}
                className="gap-2"
              >
                <SkipForward className="h-4 w-4" />
                Überspringen
              </Button>
            </>
          )}
          <Button variant="ghost" asChild className="gap-2">
            <Link to={`/plants/${plant_id}`} onClick={onClose}>
              <ExternalLink className="h-4 w-4" />
              Zur Pflanze
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
