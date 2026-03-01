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
import { useNavigate } from "react-router-dom";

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

export default function GigFeed({ mode }) {
  const { currentUser } = useAuth();
  const [publicGigs, setPublicGigs] = useState([]);
  const [personalGigs, setPersonalGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const gigsRef = collection(db, "gigs");
    
    let q = gigsRef;
    if (mode === "venue" && currentUser) {
      q = query(gigsRef, where("venueId", "==", currentUser.uid));
    }

    const unsubPublic = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPublicGigs(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading gigs:", err);
        setLoading(false);
      }
    );

    return () => unsubPublic();
  }, [currentUser, mode]);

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
    if (!eventDate) return alert("Invalid date.");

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
      alert("Added to your calendar!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (item) => {
    const isPersonal = item._source === "personal";
    const collectionName = isPersonal ? "calendarGigs" : "gigs";

    if (!window.confirm("Do you want to delete this gig?")) return;

    try {
      await deleteDoc(doc(db, collectionName, item.id));
      if (selected?.id === item.id) setSelected(null);
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  if (loading) return <div className="text-center mt-20 text-white">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-3xl  mb-8 text-center text-white">
        {mode === 'venue' ? 'Gig Posted' : 'Available Opportunities'}
      </h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((gig) => {
          const d = toDate(gig.date);
          const isPersonal = gig._source === "personal";

          return (
            <div key={`${gig._source}-${gig.id}`} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold text-blue-400 truncate">
                  {isPersonal && gig.isFavorite ? "★ " : ""}{gig.title}
                </h2>
                <span className="bg-gray-700 text-gray-200 text-xs font-bold px-2 py-1 rounded-full">${gig.pay}</span>
              </div>

              <div className="text-gray-300 space-y-1 mb-4 text-sm">
                <p>📍 {gig.venue}</p>
                <p>📅 {formatDate(d)}</p>
                <p>⏰ {formatTimeRange(gig)}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-sm font-semibold"
                  onClick={() => {
                    const idToOpen =
                      gig._source === "personal" ? gig.sourceGigId : gig.id;

                    if (!idToOpen) {
                      alert("No details available.");
                      return;
                    }

                    console.log("NAVIGATING TO:", `/gigs/${idToOpen}`);
                    navigate(`/gigs/${idToOpen}`);
                  }}
                >
                  Details
                </button>

                {mode === 'artist' && !isPersonal && (
                  <button onClick={() => addToCalendar(gig)} className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-semibold">
                    Add to Calendar
                  </button>
                )}

                {(isPersonal || (mode === 'venue' && currentUser?.uid === gig.venueId)) && (
                  <button onClick={() => handleDelete(gig)} className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-semibold">
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}