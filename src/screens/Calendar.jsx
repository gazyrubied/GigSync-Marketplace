import { useEffect, useState } from "react";
import { auth, db } from "../config/firebase"; 
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
} from "firebase/firestore";

export default function Calendar() {
  const user = auth.currentUser;
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("");
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);

  // Load this user's gigs from Firestore
  useEffect(() => {
    if (!user) return;

    const gigsRef = collection(db, "calendarGigs");
    const q = query(
      gigsRef,
      where("userId", "==", user.uid),
      orderBy("date", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEvents(list);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddGig = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !venue.trim() || !date) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "calendarGigs"), {
        userId: user.uid,
        title: title.trim(),
        venue: venue.trim(),
        date: new Date(date), // stored as Timestamp in Firestore
        createdAt: new Date(),
      });

      setTitle("");
      setVenue("");
      setDate("");
    } catch (err) {
      console.error("Error adding gig to calendar:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 text-white">
      <h1 className="text-3xl font-bold mb-6 text-center">Gig Calendar</h1>

      {/* Add Gig Form */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Add Gig to Calendar</h2>
        <form onSubmit={handleAddGig} className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <label className="block text-sm mb-1 text-gray-300">
              Gig Title
            </label>
            <input
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Wedding, Bar Show, etc."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-sm mb-1 text-gray-300">
              Venue
            </label>
            <input
              className="w-full p-2 rounded bg-gray-700 text-white"
              placeholder="Venue name"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
          </div>

          <div className="md:col-span-1">
            <label className="block text-sm mb-1 text-gray-300">
              Date
            </label>
            <input
              type="date"
              className="w-full p-2 rounded bg-gray-700 text-white"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-semibold"
            >
              {saving ? "Saving..." : "Add to Calendar"}
            </button>
          </div>
        </form>
      </div>

      {/* Events List */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-4">Upcoming Gigs</h2>

        {events.length === 0 && (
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
                className="flex justify-between items-center bg-gray-900 rounded-lg px-4 py-3"
              >
                <div>
                  <div className="font-semibold">{gig.title}</div>
                  <div className="text-sm text-gray-400">{gig.venue}</div>
                </div>
                <div className="text-sm text-gray-300">
                  {dateObj.toLocaleDateString()}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
