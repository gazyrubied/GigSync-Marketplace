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

  if (loading) return <div className="text-center mt-20 text-white font-bold animate-pulse">Loading venue profile...</div>;
  
  if (venue === false) return (
    <div className="text-center mt-40 text-white flex flex-col items-center gap-4 animate-fadeIn">
      <p className="text-xl font-bold text-red-400">Venue not found</p>
      <button 
        onClick={() => navigate(-1)} 
        className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg transform hover:scale-105 flex items-center gap-2"
      >
        <span>&larr;</span> Back to Gigs
      </button>
    </div>
  );

  const displayVenueName = venue.displayName || venue.venueName || "Venue Profile";

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl border border-gray-700 text-white shadow-2xl animate-fadeIn">
      <button onClick={() => navigate(-1)} className="text-blue-500 hover:text-blue-400 text-xs font-black uppercase tracking-[0.15em] mb-6 flex items-center gap-2 transition-colors">
        &larr; Back to Gigs
      </button>

      <div className="flex items-center gap-6 mb-8 border-b border-gray-700 pb-8">
        
        {venue.photo ? (
          <img 
            src={venue.photo} 
            alt="Venue" 
            className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 shadow-lg"
          />
        ) : (
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center border-4 border-blue-500 shadow-inner shadow-2xl shrink-0">
            <span className="text-5xl font-bold text-blue-400 opacity-80 uppercase">
              {displayVenueName.charAt(0)}
            </span>
          </div>
        )}

        <div>
          <h1 className="text-4xl font-bold mb-2">{displayVenueName}</h1>
          
          <div className="flex flex-col gap-3">
            <p className="text-gray-400 flex items-center gap-2">
              📍 {venue.address ? `${venue.address}, ` : ''}{venue.city || "City"}, {venue.state || "State"}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-1">
              
              {venue.address && (
                <a 
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venue.address}, ${venue.city}, ${venue.state}`)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gray-900/50 hover:bg-gray-800 text-blue-400 border border-gray-700/50 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                >
                  🗺️ Get Directions
                </a>
              )}

              {venue.email && (
                <a 
                  href={`mailto:${venue.email}?subject=GigSync Inquiry: ${displayVenueName}`}
                  className="inline-flex items-center gap-2 bg-gray-900/50 hover:bg-gray-800 text-blue-400 border border-gray-700/50 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                >
                  ✉️ Contact Venue
                </a>
              )}

            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h2 className="text-xl font-bold text-blue-400 mb-3">About Venue</h2>
          <p className="text-gray-300 font-medium leading-relaxed bg-gray-900/30 p-4 rounded-xl border border-gray-700/50">
            {venue.bio || "No details provided."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900/50 p-6 rounded-xl border border-gray-700/50">
          <div>
            <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Max Capacity</h3>
            <p className="text-white font-medium">{venue.capacity || "N/A"}</p>
          </div>
          <div>
            <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">PA System</h3>
            <p className="text-white font-medium">{venue.paSystem || "N/A"}</p>
          </div>
          
          <div className="md:col-span-2 border-t border-gray-700/50 pt-4">
            <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Available Backline</h3>
            <p className="text-gray-300">{venue.backline || "No backline info provided."}</p>
          </div>

          {venue.loadIn && (
            <div className="md:col-span-2 border-t border-gray-700/50 pt-4">
              <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Load-in Instructions</h3>
              <p className="text-gray-300">{venue.loadIn}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}