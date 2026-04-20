import { useEffect, useMemo, useState } from "react";
import { auth, db } from "../config/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  deleteDoc,
} from "firebase/firestore";

export default function Calendar() {
  const user = auth.currentUser;

  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState(""); 
  const [type, setType] = useState("Other");

  const [manualGigs, setManualGigs] = useState([]);
  const [marketGigs, setMarketGigs] = useState([]);
  const events = useMemo(() => [...manualGigs, ...marketGigs], [manualGigs, marketGigs]);
  const [saving, setSaving] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  // modal + day drawer
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDayISO, setSelectedDayISO] = useState(null);

  // calendar view (month)
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(1);
    return d;
  });

 
 const TYPES = useMemo(() => ["Rehearsal", "Studio", "Travel", "Personal", "Other"], []);
 const typeBadgeClass = (t) => {
    switch ((t || "Other").toLowerCase()) {
      case "rehearsal":
        return "bg-indigo-600/20 text-indigo-200 border-indigo-500/30"; // Purple
      case "studio":
        return "bg-emerald-600/20 text-emerald-200 border-emerald-500/30"; // Green
      case "travel":
        return "bg-amber-600/20 text-amber-200 border-amber-500/30"; // Yellow
      case "personal":
        return "bg-pink-600/20 text-pink-200 border-pink-500/30"; // Pink
      default:
        return "bg-gray-600/20 text-gray-200 border-gray-500/30"; // Gray fallback
    }
  };

  const toISODate = (d) => {
    if (!d || Number.isNaN(d.getTime())) return null;
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    const yyyy = x.getFullYear();
    const mm = String(x.getMonth() + 1).padStart(2, "0");
    const dd = String(x.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const getLocalTodayISO = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const startOfMonthGrid = (monthDate) => {
    const first = new Date(monthDate);
    const dow = first.getDay(); 
    const start = new Date(first);
    start.setDate(first.getDate() - dow); 
    start.setHours(0, 0, 0, 0);
    return start;
  };

  const buildMonthGrid = (monthDate) => {
    const start = startOfMonthGrid(monthDate);
    const days = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const monthLabel = useMemo(() => {
    return viewDate.toLocaleString(undefined, { month: "long", year: "numeric" });
  }, [viewDate]);

  const gridDays = useMemo(() => buildMonthGrid(viewDate), [viewDate]);

  const normalizedEvents = useMemo(() => {
    return (events || []).map((gig) => {
      let dateObj;
      if (gig.date?.toDate) {
        dateObj = gig.date.toDate();
      } else if (typeof gig.date === "string" && gig.date.includes("-")) {
        const [y, m, dNum] = gig.date.split("-").map(Number);
        dateObj = new Date(y, m - 1, dNum);
      } else {
        dateObj = new Date(gig.date);
      }
      
      if (dateObj && !Number.isNaN(dateObj.getTime())) {
        dateObj.setHours(0, 0, 0, 0);
      }
      const isoDay = toISODate(dateObj);
      
      return { ...gig, dateObj, isoDay, type: gig.type || "Other" };
    });
  }, [events]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const ev of normalizedEvents) {
      if (!ev.isoDay) continue;
      if (!map.has(ev.isoDay)) map.set(ev.isoDay, []);
      map.get(ev.isoDay).push(ev);
    }
    for (const [k, arr] of map.entries()) {
      arr.sort((a, b) => {
        const at = a.createdAt?.toDate ? a.createdAt.toDate() : a.createdAt ? new Date(a.createdAt) : null;
        const bt = b.createdAt?.toDate ? b.createdAt.toDate() : b.createdAt ? new Date(b.createdAt) : null;
        const av = at?.getTime?.() ?? 0;
        const bv = bt?.getTime?.() ?? 0;
        if (av !== bv) return av - bv;
        return String(a.title).localeCompare(String(b.title));
      });
      map.set(k, arr);
    }
    return map;
  }, [normalizedEvents]);

  const todayISO = useMemo(() => toISODate(new Date()), []);

  useEffect(() => {
    if (!user) return;

    const qManual = query(collection(db, "calendarGigs"), where("userId", "==", user.uid));
    const unsubManual = onSnapshot(qManual, (snap) => {
      setManualGigs(snap.docs.map(d => ({ 
        id: d.id, 
        ...d.data(), 
        _source: 'manual' 
      })));
    });

    const qMarket = query(
      collection(db, "applications"), 
      where("artistId", "==", user.uid), 
      where("status", "==", "confirmed")
    );
    const unsubMarket = onSnapshot(qMarket, (snap) => {
      setMarketGigs(snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        title: d.data().gigTitle || d.data().title, 
        _source: 'marketplace',
        type: 'Work' 
      })));
    });

    return () => {
      unsubManual();
      unsubMarket();
    };
  }, [user]);

  const handleAddGig = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !venue.trim() || !date) return;

    const todayStr = getLocalTodayISO();
    if (date < todayStr) {
      alert("You cannot schedule a gig in the past!");
      return; 
    }

    setSaving(true);
    try {
      const [y, m, dNum] = date.split("-").map(Number);
      const d = new Date(y, m - 1, dNum);
      d.setHours(0, 0, 0, 0);

      await addDoc(collection(db, "calendarGigs"), {
        userId: user.uid,
        title: title.trim(),
        venue: venue.trim(),
        date: d,
        type: type || "Other",
        createdAt: new Date(),
      });

      setTitle("");
      setVenue("");
      setDate("");
      setType("Other");
    } catch (err) {
      console.error("Error adding gig to calendar:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGig = async (eventObj) => {
    if (!eventObj || !eventObj.id) return;
    try {
      const targetCollection = eventObj._source === 'marketplace' ? 'applications' : 'calendarGigs';
      await deleteDoc(doc(db, targetCollection, eventObj.id));
      
      if (selectedEvent?.id === eventObj.id) {
        setSelectedEvent(null);
      }
    } catch (err) {
      console.error("Error deleting gig:", err);
    }
  };

  const closeModal = () => setSelectedEvent(null);

  const goPrevMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() - 1);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setViewDate(d);
  };

  const goNextMonth = () => {
    const d = new Date(viewDate);
    d.setMonth(d.getMonth() + 1);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setViewDate(d);
  };

  const goToday = () => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    setViewDate(d);
    setSelectedDayISO(toISODate(new Date()));
  };

  const selectedDayEvents = useMemo(() => {
    if (!selectedDayISO) return [];
    return eventsByDay.get(selectedDayISO) || [];
  }, [eventsByDay, selectedDayISO]);

return (
    <div className="max-w-6xl mx-auto mt-10 text-white px-4">
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold flex-1">Gig Calendar</h1>
        <button
          onClick={() => setShowManualForm(!showManualForm)}
          className="bg-gray-800 border border-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm transition shadow-lg"
        >
          {showManualForm ? "✕ Cancel" : "+ Add Custom Event"}
        </button>
      </div>

      {showManualForm && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-8 transition-all animate-fadeIn">
          {/* <h2 className="text-xl mb-4">Add Custom Event</h2> */}

          <form onSubmit={handleAddGig} className="grid gap-4 md:grid-cols-4">
            <div className="md:col-span-1">
              <label className="block text-sm mb-1 text-gray-300">Event Title</label>
              <input
                className="w-full p-2 rounded bg-gray-700 text-white"
                placeholder="Rehearsal, Travel, etc."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-sm mb-1 text-gray-300">Location/Venue</label>
              <input
                className="w-full p-2 rounded bg-gray-700 text-white"
                placeholder="Location"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-sm mb-1 text-gray-300">Date</label>
              <input
                type="date"
                className="w-full p-2 rounded bg-gray-700 text-white"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={getLocalTodayISO()} 
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-sm mb-1 text-gray-300">Category</label>
              <select
                className="w-full p-2 rounded bg-gray-700 text-white"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-semibold disabled:opacity-60"
              >
                {saving ? "Saving..." : "Add to Calendar"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Calendar Header */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={goPrevMonth}
            className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600"
            aria-label="Previous month"
          >
            ←
          </button>
          <button
            onClick={goToday}
            className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600"
          >
            Today
          </button>
          <button
            onClick={goNextMonth}
            className="px-3 py-2 rounded bg-gray-700 hover:bg-gray-600"
            aria-label="Next month"
          >
            →
          </button>
        </div>

        <div className="text-lg font-semibold">{monthLabel}</div>

        <div className="text-sm text-gray-400">
          Click a day to view events. Click an event for details.
        </div>
      </div>

      {/* Month Grid + Day Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Month Grid */}
        <div className="lg:col-span-2 bg-gray-800 border border-gray-700 rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 bg-gray-900 border-b border-gray-700">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => (
              <div key={w} className="px-3 py-2 text-xs font-semibold text-gray-300">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {gridDays.map((day) => {
              const iso = toISODate(day);
              const inMonth = day.getMonth() === viewDate.getMonth();
              const isToday = iso === todayISO;
              const isSelected = iso === selectedDayISO;

              const dayEvents = eventsByDay.get(iso) || [];
              const overflow = dayEvents.length - 2;

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedDayISO(iso)}
                  className={[
                    "min-h-[110px] border border-gray-700/60 p-2 text-left hover:bg-gray-900/50 transition",
                    inMonth ? "bg-gray-800" : "bg-gray-900/40",
                    isSelected ? "ring-2 ring-blue-500/60" : "",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={[
                        "text-xs font-semibold",
                        inMonth ? "text-gray-200" : "text-gray-500",
                      ].join(" ")}
                    >
                      {day.getDate()}
                    </div>

                    {isToday && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-200">
                        Today
                      </span>
                    )}
                  </div>

                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedEvent(ev);
                        }}
                        className={[
                          "cursor-pointer text-[11px] px-2 py-1 rounded border truncate",
                          typeBadgeClass(ev.type),
                        ].join(" ")}
                        title={`${ev.title} • ${ev.venue}`}
                      >
                        {ev.title}
                      </div>
                    ))}

                    {overflow > 0 && (
                      <div className="text-[11px] text-gray-400">
                        +{overflow} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Day Panel */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
          <div className="flex items-center justify-between">
           <h3 className="text-lg font-semibold">
            {selectedDayISO ? (() => {
          const [y, m, dNum] = selectedDayISO.split("-");
          return `${Number(m)}/${Number(dNum)}/${y}`;
          })() : "Select a day"}
            </h3>
            {selectedDayISO && (
              <button
                onClick={() => setSelectedDayISO(null)}
                className="text-sm text-gray-300 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mt-4">
            {!selectedDayISO && (
              <p className="text-sm text-gray-400">
                Pick a day on the calendar to see all events.
              </p>
            )}

            {selectedDayISO && selectedDayEvents.length === 0 && (
              <p className="text-sm text-gray-400">No events for this day.</p>
            )}

            {selectedDayISO && selectedDayEvents.length > 0 && (
              <ul className="space-y-3">
                {selectedDayEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="bg-gray-900 rounded-lg border border-gray-700 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="cursor-pointer flex-1 min-w-0"
                        onClick={() => setSelectedEvent(ev)}
                        title="Click for details"
                      >
                        <div className="font-semibold flex items-center gap-2">
                          <span className="truncate">{ev.title}</span>
                          <span
                            className={[
                              "text-[11px] px-2 py-0.5 rounded-full border shrink-0",
                              typeBadgeClass(ev.type),
                            ].join(" ")}
                          >
                            {ev.type}
                          </span>
                        </div>
                        <div className="text-sm text-gray-400 truncate">{ev.venue}</div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteGig(ev);
                        }}
                        className="text-xs bg-red-600 hover:bg-red-500 px-3 py-1 rounded font-semibold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg bg-gray-900 border border-gray-700 rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold">{selectedEvent.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={[
                      "text-xs px-2 py-1 rounded-full border",
                      typeBadgeClass(selectedEvent.type),
                    ].join(" ")}
                  >
                    {selectedEvent.type || "Other"}
                  </span>
                  <span className="text-sm text-gray-300">
                    {selectedEvent.dateObj?.toLocaleDateString?.() || "—"}
                  </span>
                </div>
              </div>

              <button
                onClick={closeModal}
                className="text-gray-300 hover:text-white text-sm"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <div>
                <div className="text-xs text-gray-400">Venue</div>
                <div className="text-sm text-gray-200">{selectedEvent.venue || "—"}</div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded font-semibold bg-gray-700 hover:bg-gray-600"
              >
                Close
              </button>

              <button
                onClick={() => {
                  handleDeleteGig(selectedEvent); 
                }}
                className="px-4 py-2 rounded font-semibold bg-red-600 hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}