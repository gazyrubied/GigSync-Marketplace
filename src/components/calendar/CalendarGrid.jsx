import { useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, Navigate } from "react-big-calendar";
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
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const calendarEvents = useMemo(() => {
    return events.map(gigToCalendarEvent);
  }, [events]);

  const Toolbar = (toolbarProps) => {
    const label = format(toolbarProps.date, "MMMM yyyy");

    return (
      <div className="rbc-toolbar">
        <div className="rbc-btn-group">
          <button
            type="button"
            onClick={() => toolbarProps.onNavigate(Navigate.PREVIOUS)}
            aria-label="Previous month"
          >
            ‹ Prev
          </button>
          <button
            type="button"
            onClick={() => toolbarProps.onNavigate(Navigate.TODAY)}
            aria-label="Go to today"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => toolbarProps.onNavigate(Navigate.NEXT)}
            aria-label="Next month"
          >
            Next ›
          </button>
        </div>
        <span className="rbc-toolbar-label">{label}</span>
        <div className="rbc-btn-group" />
      </div>
    );
  };

  const Event = ({ event }) => {
    const start = event.resource?.startTime ?? "09:00";
    const end = event.resource?.endTime ?? "10:00";
    return (
      <span>
        {start}–{end} {event.title}
      </span>
    );
  };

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
        date={currentDate}
        onNavigate={setCurrentDate}
        components={{ toolbar: Toolbar, event: Event }}
        style={{ height: 500 }}
      />
    </div>
  );
}
