import { useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventInput } from '@fullcalendar/core';
import koLocale from '@fullcalendar/core/locales/ko';
import { EVENT_TYPE_COLOR } from '@/types/calendar';
import type { CalendarEvent } from '@/types/calendar';
import EventDetailModal from './EventDetailModal';

interface CalendarViewProps {
  events: CalendarEvent[];
}

export default function CalendarView({ events }: CalendarViewProps): JSX.Element {
  const [selected, setSelected] = useState<CalendarEvent | null>(null);

  const fcEvents: EventInput[] = useMemo(
    () =>
      events.map((e) => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        backgroundColor: EVENT_TYPE_COLOR[e.type],
        borderColor: EVENT_TYPE_COLOR[e.type],
        textColor: '#FFFFFF',
        extendedProps: { raw: e },
      })),
    [events],
  );

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-md">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale={koLocale}
        firstDay={0}
        height="100%"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: '',
        }}
        buttonText={{ today: '오늘' }}
        dayMaxEventRows={3}
        events={fcEvents}
        eventDisplay="block"
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }}
        eventClick={(info) => {
          const raw = info.event.extendedProps.raw as CalendarEvent | undefined;
          if (raw) setSelected(raw);
        }}
      />

      <EventDetailModal event={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
