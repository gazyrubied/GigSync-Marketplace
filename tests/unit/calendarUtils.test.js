import { describe, it, expect } from "vitest";
import { normalizeCalendarGig, gigToCalendarEvent } from "../../src/utils/calendarUtils";

// TEST SUITE 1: normalizeCalendarGig() function
describe("normalizeCalendarGig()", () => {
  it("should add default times when they are missing", () => {
    const gig = { id: "1", title: "Wedding", venue: "Hall", date: new Date() };
    const result = normalizeCalendarGig(gig);
    expect(result.startTime).toBe("09:00");
    expect(result.endTime).toBe("10:00");
  });

  it("should add default false for isFavorite when missing", () => {
    const gig = { id: "1", title: "Wedding", venue: "Hall", date: new Date() };
    const result = normalizeCalendarGig(gig);
    expect(result.isFavorite).toBe(false);
  });

  it("should keep existing times and isFavorite when present", () => {
    const gig = {
      id: "1",
      title: "Bar Show",
      venue: "The Bar",
      date: new Date(),
      startTime: "18:00",
      endTime: "22:00",
      isFavorite: true,
    };
    const result = normalizeCalendarGig(gig);
    expect(result.startTime).toBe("18:00");
    expect(result.endTime).toBe("22:00");
    expect(result.isFavorite).toBe(true);
  });
});

// TEST SUITE 2: gigToCalendarEvent() function
describe("gigToCalendarEvent()", () => {
  it("should convert a gig into a calendar event with id and title", () => {
    const gig = {
      id: "ev1",
      title: "My Concert",
      venue: "Big Venue",
      date: new Date(2025, 2, 15),
      startTime: "14:00",
      endTime: "16:00",
      isFavorite: false,
    };
    const event = gigToCalendarEvent(gig);
    expect(event.id).toBe("ev1");
    expect(event.title).toBe("My Concert");
  });

  it("should include start and end dates on the event", () => {
    const gig = {
      id: "ev1",
      title: "My Concert",
      venue: "Big Venue",
      date: new Date(2025, 2, 15),
      startTime: "14:00",
      endTime: "16:00",
      isFavorite: false,
    };
    const event = gigToCalendarEvent(gig);
    expect(event.start).toBeDefined();
    expect(event.end).toBeDefined();
  });
});
