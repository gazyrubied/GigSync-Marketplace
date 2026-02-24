/**
 * Calendar utilities for GigSync
 * Handles Firestore schema normalization and conversion for react-big-calendar
 */

/**
 * Firestore calendarGigs schema:
 * - userId (string, required): Owner's Firebase Auth UID
 * - title (string, required): Event title
 * - venue (string, required): Venue name
 * - date (Timestamp, required): Event date
 * - startTime (string, required): "HH:mm" format (e.g. "09:00")
 * - endTime (string, required): "HH:mm" format (e.g. "11:00")
 * - isFavorite (boolean, required): Default false
 * - createdAt (Timestamp, required): When the record was created
 */

const DEFAULT_START_TIME = "09:00";
const DEFAULT_END_TIME = "10:00";

/**
 * Normalizes a calendar gig from Firestore, applying defaults for legacy documents
 * that may be missing startTime, endTime, or isFavorite
 * @param {Object} gig - Raw document from Firestore (with id)
 * @returns {Object} Normalized gig with all fields present
 */
export function normalizeCalendarGig(gig) {
  return {
    id: gig.id,
    userId: gig.userId,
    title: gig.title ?? "",
    venue: gig.venue ?? "",
    pay: gig.pay ?? 0,
    date: gig.date,
    startTime: gig.startTime ?? DEFAULT_START_TIME,
    endTime: gig.endTime ?? DEFAULT_END_TIME,
    isFavorite: gig.isFavorite ?? false,
    createdAt: gig.createdAt,
  };
}

/**
 * Converts a Firestore calendar gig to react-big-calendar event format
 * @param {Object} gig - Normalized gig (use normalizeCalendarGig first if from Firestore)
 * @returns {{ id: string, title: string, start: Date, end: Date, resource: Object }}
 */
export function gigToCalendarEvent(gig) {
  const normalized = normalizeCalendarGig(gig);
  const dateObj = normalized.date?.toDate
    ? normalized.date.toDate()
    : new Date(normalized.date);

  const [startHour, startMin] = normalized.startTime.split(":").map(Number);
  const [endHour, endMin] = normalized.endTime.split(":").map(Number);

  const start = new Date(dateObj);
  start.setHours(startHour, startMin, 0, 0);

  const end = new Date(dateObj);
  end.setHours(endHour, endMin, 0, 0);

  return {
    id: normalized.id,
    title: normalized.title,
    start,
    end,
    resource: normalized,
  };
}
