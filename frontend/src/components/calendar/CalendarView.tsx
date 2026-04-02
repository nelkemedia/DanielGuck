import { useRef, useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, EventDropArg, EventSourceFuncArg, EventInput } from '@fullcalendar/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi } from '@/api/events';
import { EventPopover } from './EventPopover';
import { CalendarLegend } from './CalendarLegend';
import { ALL_CARE_TYPES } from '@/lib/constants';
import { toast } from '@/hooks/useToast';
import type { CalendarEvent } from '@/types';

export function CalendarView() {
  const queryClient = useQueryClient();
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [activeTypes, setActiveTypes] = useState<Set<string>>(new Set(ALL_CARE_TYPES));

  const rescheduleMutation = useMutation({
    mutationFn: ({ id, date }: { id: number; date: string }) => eventsApi.reschedule(id, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast({ title: 'Termin verschoben', variant: 'success' });
    },
    onError: () => {
      toast({ title: 'Fehler beim Verschieben', variant: 'destructive' });
    },
  });

  const handleEventClick = useCallback((arg: EventClickArg) => {
    setSelectedEvent(arg.event as unknown as CalendarEvent);
  }, []);

  const handleEventDrop = useCallback((arg: EventDropArg) => {
    const eventId = arg.event.extendedProps.care_event_id as number;
    const newDate = arg.event.startStr;
    rescheduleMutation.mutate({ id: eventId, date: newDate });
  }, []);

  const toggleType = (type: string) => {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) { next.delete(type); } else { next.add(type); }
      return next;
    });
  };

  const fetchEvents = useCallback(
    (
      fetchInfo: EventSourceFuncArg,
      successCallback: (events: EventInput[]) => void,
      failureCallback: (error: Error) => void
    ) => {
      eventsApi
        .list({ start: fetchInfo.startStr, end: fetchInfo.endStr })
        .then((events) => {
          const filtered = events.filter((e) => activeTypes.has(e.extendedProps.care_type));
          successCallback(filtered as EventInput[]);
        })
        .catch(failureCallback);
    },
    [activeTypes]
  );

  return (
    <div className="space-y-3">
      <CalendarLegend activeTypes={activeTypes} onToggle={toggleType} />

      <div className="border rounded-xl overflow-hidden bg-card shadow-sm">
        <FullCalendar
          plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale="de"
          firstDay={1}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,listWeek',
          }}
          buttonText={{ today: 'Heute', month: 'Monat', listWeek: 'Liste' }}
          events={fetchEvents}
          eventClick={handleEventClick}
          editable={true}
          eventDrop={handleEventDrop}
          height="auto"
          eventTimeFormat={{ hour: undefined, minute: undefined }}
          dayMaxEvents={4}
        />
      </div>

      <EventPopover event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
