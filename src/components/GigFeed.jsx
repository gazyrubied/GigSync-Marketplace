import { useEffect, useMemo, useState } from "react";
import { db } from "../config/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { normalizeCalendarGig } from "../utils/calendarUtils";

function toDate(value) {
  if (!value) return null;
  if (value?.toDate) return value.toDate();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(d) {
  return d ? d.toLocaleDateString() : "Unknown date";
}

function formatTimeRange(item) {
  const start = item.startTime ?? "09:00";
  const end = item.endTime ?? "10:00";
  return `${start}–${end}`;
}

export default function GigFeed() {
  const { currentUser } = useAuth();
  const [publicGigs, setPublicGigs] = useState([]);
  const [personalGigs, setPersonalGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const gigsRef = collection(db, "gigs");
    const unsubPublic = onSnapshot(
      gigsRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPublicGigs(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading public gigs:", err);
        setLoading(false);
      }
    );

    return () => unsubPublic();
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setPersonalGigs([]);
      return;
    }

    const ref = collection(db, "calendarGigs");
    const q = query(ref, where("userId", "==", currentUser.uid));
    const unsubPersonal = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => normalizeCalendarGig({ id: d.id, ...d.data() }));
        setPersonalGigs(list);
      },
      (err) => {
        console.error("Error loading personal calendar gigs:", err);
      }
    );

    return () => unsubPersonal();
  }, [currentUser]);

  const items = useMemo(() => {
    const pub = publicGigs.map((g) => ({ ...g, _source: "public" }));
    const personal = personalGigs.map((g) => ({ ...g, _source: "personal" }));

    const combined = [...pub, ...personal];
    combined.sort((a, b) => {
      const aDate = toDate(a.date) ?? new Date(0);
      const bDate = toDate(b.date) ?? new Date(0);
      if (aDate - bDate !== 0) return aDate - bDate;
      const aTime = a.startTime ?? "00:00";
      const bTime = b.startTime ?? "00:00";
      return aTime.localeCompare(bTime);
    });
    return combined;
  }, [publicGigs, personalGigs]);

  const addToCalendar = async (gig) => {
    if (!currentUser) {
      alert("Please log in first.");
      return;
    }

    const eventDate = toDate(gig.date);
    if (!eventDate) {
      alert("This gig has an invalid date.");
      return;
    }

    try {
      await addDoc(collection(db, "calendarGigs"), {
        userId: currentUser.uid,
        title: gig.title ?? "",
        venue: gig.venue ?? "",
        pay: gig.pay ?? 0,
        date: eventDate,
        startTime: gig.startTime ?? "09:00",
        endTime: gig.endTime ?? "10:00",
        isFavorite: false,
        sourceGigId: gig.id,
        createdAt: new Date(),
      });
    } catch (err) {
      console.error("Error adding gig to calendar:", err);
      alert("Failed to add to calendar.");
    }
  };

  const handleDelete = async (item) => {
    const isPersonal = item._source === "personal";
    const collectionName = isPersonal ? "calendarGigs" : "gigs";

    if (!window.confirm("Do you want to delete this gig?")) return;

    try {
      await deleteDoc(doc(db, collectionName, item.id));
      if (selected?.id === item.id && selected?._source === item._source) {
        setSelected(null);
      }
    } catch (err) {
      console.error("Error deleting gig:", err);
      alert("Failed to delete.");
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-20 text-xl text-white">
        Loading opportunities...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-3xl font-bold mb-8 text-center text-white">
        Gig Feed
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((gig) => {
          const d = toDate(gig.date);
          const isPersonal = gig._source === "personal";

          return (
            <div
              key={`${gig._source}-${gig.id}`}
              className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-blue-500 transition duration-300"
            >
              <div className="flex justify-between items-start mb-4 gap-2">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-blue-400 truncate">
                    {isPersonal && gig.isFavorite ? "★ " : ""}
                    {gig.title}
                  </h2>
                  {isPersonal && (
                    <span className="inline-block mt-2 text-xs bg-gray-600 text-gray-200 font-bold px-2 py-1 rounded-full">
                      Personal
                    </span>
                  )}
                </div>
                <span className="bg-gray-700 text-gray-200 text-xs font-bold px-2 py-1 rounded-full">
                  ${gig.pay ?? 0}
                </span>
              </div>

              <div className="text-gray-300 space-y-2 mb-4">
                <p className="flex items-center gap-2">
                  <span className="text-gray-500">📍</span> {gig.venue}
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-gray-500">📅</span> {formatDate(d)}
                </p>
                <p className="flex items-center gap-2">
                  <span className="text-gray-500">⏰</span> {formatTimeRange(gig)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition text-sm font-semibold"
                  onClick={() => setSelected(gig)}
                >
                  Details
                </button>

                {!isPersonal && (
                  <button
                    onClick={() => addToCalendar(gig)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition text-sm font-semibold"
                  >
                    Add to Calendar
                  </button>
                )}

                <button
                  onClick={() => handleDelete(gig)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition text-sm font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <p className="text-center text-gray-500 col-span-full">
            No gigs found.
          </p>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            onClick={() => setSelected(null)}
            aria-label="Close"
          />
          <div className="relative w-full max-w-lg mx-4 bg-gray-900 border border-gray-700 rounded-xl p-6 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold">{selected.title}</h3>
                <p className="text-gray-400">{selected.venue}</p>
              </div>
              <span className="text-sm bg-gray-700 text-gray-200 font-bold px-2 py-1 rounded-full">
                ${selected.pay ?? 0}
              </span>
            </div>
            <div className="mt-4 space-y-2 text-gray-200">
              <div>
                <span className="text-gray-400">Date: </span>
                {formatDate(toDate(selected.date))}
              </div>
              <div>
                <span className="text-gray-400">Time: </span>
                {formatTimeRange(selected)}
              </div>
              <div>
                <span className="text-gray-400">Type: </span>
                {selected._source === "personal" ? "Personal" : "Public"}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

