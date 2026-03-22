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
import toast from "react-hot-toast"; 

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
  const navigate = useNavigate(); 
  const [publicGigs, setPublicGigs] = useState([]);
  const [personalGigs, setPersonalGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGig, setSelectedGig] = useState(null);


  useEffect(() => {
    const gigsRef = collection(db, "gigs");
    let q = gigsRef;

    if (mode === "venue" && currentUser) {
      q = query(gigsRef, where("venueUid", "==", currentUser.uid));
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
    if (!currentUser) return toast.error("Please log in first.");
    const eventDate = toDate(gig.date);
    if (!eventDate) return toast.error("Invalid date.");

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
      toast.success("Added to your calendar!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to add to calendar.");
    }
  };

  const handleDelete = (item) => {
    const isPersonal = item._source === "personal";
    const collectionName = isPersonal ? "calendarGigs" : "gigs";

    toast((t) => (
      <div className="flex flex-col gap-3">
        <span className="font-semibold text-gray-800">
          Are you sure you want to delete this gig?
        </span>
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id); 
              const deleteToast = toast.loading("Deleting gig...");
              
              try {
                await deleteDoc(doc(db, collectionName, item.id));
                if (selectedGig?.id === item.id) setSelectedGig(null);
                toast.success("Gig deleted successfully!", { id: deleteToast });
              } catch (err) {
                console.error("Error deleting:", err);
                toast.error("Failed to delete.", { id: deleteToast });
              }
            }}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md font-medium transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  if (loading) return <div className="text-center mt-20 text-white">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-4xl font-bold mb-8 text-center text-white">
        {mode === 'venue' ? ' Managed Gigs' : 'Gig Feed'}
      </h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20 p-10 bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-3xl text-center">
          <h2 className="text-2xl font-bold text-white mb-2">No Gigs Found</h2>
          <p className="text-gray-400 max-w-sm mb-8">
            {mode === 'venue' 
              ? "You haven't posted any gigs yet"
              : "There are no gigs available right now. Check back later for new opportunities!"}
          </p>
          
          {mode === 'venue' && (
            <button 
              onClick={() => navigate("/create-gig")}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg transform hover:scale-105"
            >
              Post Your First Gig
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((gig) => {
            const d = toDate(gig.date);
            const isPersonal = gig._source === "personal";

            return (
              <div key={`${gig._source}-${gig.id}`} className="bg-gray-800 p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition shadow-lg flex flex-col justify-between">
                <div>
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
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-700">
                  <button 
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-sm font-semibold" 
                    onClick={() => setSelectedGig(gig)}
                  >
                    Details
                  </button>

                  {mode === 'artist' && !isPersonal && (
                    <button onClick={() => addToCalendar(gig)} className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-sm font-semibold">
                      Add to Calendar
                    </button>
                  )}

                  {(isPersonal || (mode === 'venue' && currentUser?.uid === gig.venueUid)) && (
                    <button 
                      onClick={() => handleDelete(gig)} 
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fadeIn">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-lg w-full shadow-2xl text-white">
            <h2 className="text-3xl font-bold text-blue-400 mb-2">{selectedGig.title}</h2>
            <p className="text-gray-400 mb-6">{selectedGig.venue} • ${selectedGig.pay}</p>
            
            <div className="space-y-4 text-gray-300 mb-8 border-y border-gray-700 py-6">
              <div className="grid grid-cols-2 gap-4">
                <p><span className="text-gray-500 font-bold uppercase text-xs block">Date</span> {formatDate(toDate(selectedGig.date))}</p>
                <p><span className="text-gray-500 font-bold uppercase text-xs block">Time</span> {formatTimeRange(selectedGig)}</p>
              </div>
              <p>
                <span className="text-gray-500 font-bold uppercase text-xs block">Looking for</span> 
                {selectedGig.targetGenre || "Any genre / Open to all"}
              </p>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedGig(null)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 py-3 rounded-xl font-bold transition text-sm"
              >
                Close
              </button>
              {mode === 'artist' && (
                <button className="flex-1 bg-blue-600 hover:bg-blue-500 py-3 rounded-xl font-bold transition text-sm">
                  Apply Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}