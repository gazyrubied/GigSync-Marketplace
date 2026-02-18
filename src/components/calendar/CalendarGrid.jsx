import { useMemo } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import { gigToCalendarEvent } from "../../utils/calendarUtils";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./Calendar.css";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  startOfWeek,
  getDay,
  locales,
});

/**
 * Month grid view of calendar events.
 * Converts gigs to calendar format and displays them in a monthly grid.
 */
export default function CalendarGrid({ events, onSelectEvent }) {
  const calendarEvents = useMemo(() => {
    return events.map(gigToCalendarEvent);
  }, [events]);

  return (
    <div className="calendar-grid-container">
      <Calendar
        localizer={localizer}
        events={calendarEvents}
        startAccessor="start"
        endAccessor="end"
        view="month"
        views={["month"]}
        onSelectEvent={onSelectEvent}
        style={{ height: 500 }}
      />
    </div>
  );
}
