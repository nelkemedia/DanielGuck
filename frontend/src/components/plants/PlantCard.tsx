import { Link } from 'react-router-dom';
import { MapPin, Droplets, AlertTriangle, Flower2 } from 'lucide-react';
import { format, parseISO, isToday, isPast } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { InventoryPlant } from '@/types';

interface Props {
  plant: InventoryPlant;
}

export function PlantCard({ plant }: Props) {
  const imageUrl = plant.image_url;
  const isOverdue = plant.overdue_count > 0;
  const wateringToday = plant.next_watering ? isToday(parseISO(plant.next_watering)) : false;
  const wateringOverdue = plant.next_watering ? isPast(parseISO(plant.next_watering)) && !wateringToday : false;

  return (
    <Link to={`/plants/${plant.id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer group h-full">
        {/* Image */}
        <div className="relative h-40 bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={plant.nickname}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Flower2 className="h-14 w-14 text-muted-foreground/30" />
            </div>
          )}
          {isOverdue && (
            <div className="absolute top-2 right-2">
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                {plant.overdue_count} überfällig
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-4">
          <h3 className="font-semibold truncate">{plant.nickname}</h3>
          {plant.species && (
            <p className="text-xs text-muted-foreground truncate italic">{plant.species.common_name}</p>
          )}

          <div className="mt-2 space-y-1.5">
            {plant.location && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">{plant.location}</span>
              </div>
            )}
            {plant.next_watering && (
              <div className={`flex items-center gap-1.5 text-xs ${wateringOverdue ? 'text-red-600' : wateringToday ? 'text-blue-600 font-medium' : 'text-muted-foreground'}`}>
                <Droplets className="h-3 w-3 shrink-0" />
                <span>
                  {wateringOverdue
                    ? 'Gießen überfällig!'
                    : wateringToday
                    ? 'Heute gießen'
                    : `Gießen: ${format(parseISO(plant.next_watering), 'd. MMM', { locale: de })}`}
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {plant.active_reminders_count} Erinnerung{plant.active_reminders_count !== 1 ? 'en' : ''}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
