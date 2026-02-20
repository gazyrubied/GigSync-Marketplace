import { useEffect, useState } from "react";
import { db } from "../config/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import EventForm from "../components/calendar/EventForm";
import CalendarGrid from "../components/calendar/CalendarGrid";

export default function Calendar() {
  const { currentUser: user } = useAuth();
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Load this user's gigs from Firestore
  useEffect(() => {
    if (!user || !user.role) {
      setEvents([]);
      setLoadError(null);
      return;
    }

    setLoadError(null);
    const gigsRef = collection(db, "calendarGigs");
    const q = query(gigsRef, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        list.sort((a, b) => {
          const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date);
          const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date);
          return dateA - dateB;
        });
        setEvents(list);
      },
      (err) => {
        console.error("Firestore calendar error:", err);
        setLoadError(err.message || "Failed to load calendar events.");
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleAddGig = async (formData) => {
    if (!user) return;

    setSaving(true);
    try {
      const [y, m, d] = formData.date.split("-").map(Number);
      const eventDate = new Date(y, m - 1, d);

      await addDoc(collection(db, "calendarGigs"), {
        userId: user.uid,
        title: formData.title,
        venue: formData.venue,
        date: eventDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        isFavorite: formData.isFavorite ?? false,
        createdAt: new Date(),
      });
    } catch (err) {
      console.error("Error adding gig to calendar:", err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  //  Delete a gig from the calendar
  const handleDeleteGig = async (id) => {
    try {
      await deleteDoc(doc(db, "calendarGigs", id));
      // onSnapshot listener will auto-update `events`
    } catch (err) {
      console.error("Error deleting gig:", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 text-white">
      <h1 className="text-3xl font-bold mb-6 text-center">Gig Calendar</h1>

      {!user && (
        <p className="text-center text-amber-400 mb-6">
          Please log in to add and view calendar events.
        </p>
      )}

      {/* Add Gig Form */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Add Gig to Calendar</h2>
        {user ? (
          <EventForm onSubmit={handleAddGig} saving={saving} />
        ) : (
          <p className="text-gray-400">Log in to add events.</p>
        )}
      </div>

      {loadError && (
        <p className="text-center text-red-400 mb-6">{loadError}</p>
      )}

      {/* Month Grid */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">
          Calendar — Use arrows to change month
        </h2>
        <CalendarGrid events={user ? events : []} onSelectEvent={() => {}} />
      </div>

      {/* Events List */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">Upcoming Gigs</h2>

        {!user && (
          <p className="text-gray-400 text-sm">Log in to see your gigs.</p>
        )}
        {user && events.length === 0 && (
          <p className="text-gray-400 text-sm">
            No gigs on your calendar yet. Add one above!
          </p>
        )}

        <ul className="space-y-3">
          {events.map((gig) => {
            const dateObj =
              gig.date?.toDate ? gig.date.toDate() : new Date(gig.date);

            return (
              <li
                key={gig.id}
                className="flex flex-col md:flex-row md:items-center md:justify-between bg-gray-900 rounded-lg px-4 py-3 gap-2"
              >
                <div>
                  <div className="font-semibold">{gig.title}</div>
                  <div className="text-sm text-gray-400">{gig.venue}</div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-sm text-gray-300">
                    {dateObj.toLocaleDateString()}
                  </div>
                  <button
                    onClick={() => handleDeleteGig(gig.id)}
                    className="text-xs bg-red-600 hover:bg-red-500 px-3 py-1 rounded font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
