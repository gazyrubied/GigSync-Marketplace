import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../config/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function VenueProfile() {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVenue = async () => {
      try {
        const docRef = doc(db, "users", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && docSnap.data().role === 'venue') {
          setVenue(docSnap.data());
        } else {
          setVenue(false); 
        }
      } catch (error) {
        console.error("Error fetching venue:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVenue();
  }, [id]);

  if (loading) return <div className="text-center mt-20 text-white">Loading venue profile...</div>;
  if (venue === false) return (
  <div className="text-center mt-40 text-white flex flex-col items-center gap-4">
    <p className="text-xl font-bold text-White-600">Venue not found</p>
    <button 
      onClick={() => navigate(-1)} 
      className="bg-blue-600 hover:bg-blue-400 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg transform hover:scale-105 flex items-center gap-2"
    >
      <span>&larr;</span> Back to Gigs
    </button>
  </div>
);
  return (
    <div className="max-w-3xl mx-auto mt-10 bg-gray-800 p-8 rounded-xl border border-gray-700 text-white shadow-2xl">
      <button onClick={() => navigate(-1)} className="text-blue-400 hover:text-blue-300 mb-6 text-sm font-bold">
        &larr; Back to Gigs
      </button>

      <div className="flex items-center gap-6 mb-8 border-b border-gray-700 pb-8">
        <img 
          src={venue.photo || "https://via.placeholder.com/150"} 
          alt="Venue" 
          className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 shadow-lg"
        />
        <div>
          <h1 className="text-4xl font-bold">{venue.venueName || "Venue Profile"}</h1>
          <p className="text-gray-400 mt-2">📍 {venue.city}, {venue.state}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-blue-400 mb-2">About Venue</h2>
          <p className="text-gray-300 font-bold leading-relaxed">{venue.bio || "No Bio Provided."}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-900 p-6 rounded-lg border border-gray-700">
          <div>
            <h3 className="text-gray-500 font-bold uppercase text-xs mb-1">Maxx Capacity</h3>
            <p className="text-lg">{venue.capacity || "N/A"}</p>
          </div>
          <div>
            <h3 className="text-gray-500 font-bold uppercase text-xs mb-1">PA System</h3>
            <p className="text-lg">{venue.paSystem || "N/A"}</p>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-gray-500 font-bold uppercase text-xs mb-1">Backline</h3>
            <p className="text-gray-300">{venue.backline || "No backline info provided."}</p>
          </div>
        </div>
      </div>
    </div>
  );
}