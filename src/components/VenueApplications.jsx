import { useEffect, useState } from "react";
import { db } from "../config/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export default function VenueApplications() {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [loadingArtist, setLoadingArtist] = useState(false);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'venue') return;

    try {
      const q = query(
        collection(db, "applications"),
        where("venueId", "==", currentUser.uid)
      );

      const unsub = onSnapshot(q, (snapshot) => {
        try {
          const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          
          apps.sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (a.status !== 'pending' && b.status === 'pending') return 1;
            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;
            return timeB - timeA;
          });
          
          setApplications(apps);
          setLoading(false);
        // eslint-disable-next-line no-unused-vars
        } catch (sortError) {
          setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          setLoading(false);
        }
      });

      return () => unsub();
    } catch (error) {
      console.error("Listener error:", error);
      setLoading(false);
    }
  }, [currentUser]);

  // 2. Accept or Decline Function
  const handleStatusUpdate = async (appId, newStatus) => {
    const toastId = toast.loading("Updating status...");
    try {
      await updateDoc(doc(db, "applications", appId), { status: newStatus });
      toast.success(`Application ${newStatus}!`, { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status", { id: toastId });
    }
  };

  const handleViewProfile = async (userId) => {
    setLoadingArtist(true);
    setSelectedArtist({ loading: true }); // Open modal in loading state
    
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        setSelectedArtist({ id: userDoc.id, ...userDoc.data() });
      } else {
        toast.error("Artist profile not found.");
        setSelectedArtist(null);
      }
    } catch (error) {
      console.error("Error fetching artist:", error);
      toast.error("Failed to load profile.");
      setSelectedArtist(null);
    } finally {
      setLoadingArtist(false);
    }
  };

  if (loading) return <div className="text-gray-400 text-center mt-10 animate-pulse">Loading applicant inbox...</div>;

  return (
    <div className="p-4">
      {applications.length === 0 ? (
        <div className="bg-gray-800/50 border border-dashed border-gray-600 rounded-2xl p-10 text-center text-gray-400">
          No applications yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map(app => (
            <div key={app.id} className="bg-gray-800 border border-gray-700 p-5 rounded-xl flex flex-col justify-between gap-4 hover:border-blue-500/50 transition-colors shadow-lg">
              
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-white truncate">{app.applicantName || app.artistName || "Unknown Artist"}</h3>
                  {app.status !== 'pending' && (
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${app.status === 'confirmed' ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
                      {app.status}
                    </span>
                  )}
                </div>

                <div className="mt-1 mb-4">
                  <p className="text-xs text-gray-400 font-semibold">
                    {app.artistGenre || "Genre Unspecified"} 
                    {app.artistInstruments && ` • ${app.artistInstruments}`}
                  </p>
                  
                  {app.artistSocial && (
                    <a 
                      href={app.artistSocial} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block mt-2 text-[10px] bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600 hover:text-white px-3 py-1.5 rounded-lg font-bold uppercase tracking-wider transition-colors"
                    >
                      🎵 Listen to Portfolio
                    </a>
                  )}
                </div>
                
                <p className="text-sm text-gray-400">
                  Applied for: <span className="text-blue-400 font-semibold">{app.gigTitle || "Unknown Gig"}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Pay: ${app.pay || "0"} | Date: {app.date?.toDate ? app.date.toDate().toLocaleDateString() : 'Unknown'}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-700 flex flex-wrap gap-2">
                <button 
                 onClick={() => handleViewProfile(app.artistId)} 
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-xs font-bold py-2 rounded-lg transition-colors"
                      >
                  View Profile
                  </button>
                
                {app.status === 'pending' && (
                  <>
                    <button 
                      onClick={() => handleStatusUpdate(app.id, 'declined')}
                      className="flex-1 bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600 hover:text-white text-xs font-bold py-2 rounded-lg transition-all"
                    >
                      Decline
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate(app.id, 'confirmed')}
                      className="flex-1 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white text-xs font-bold py-2 rounded-lg transition-all shadow-lg"
                    >
                      Accept
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}


      {selectedArtist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fadeIn" onClick={() => setSelectedArtist(null)}>
          <div 
            className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full shadow-2xl text-white relative"
            onClick={(e) => e.stopPropagation()} 
          >
            <button onClick={() => setSelectedArtist(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl">✕</button>
            
            {loadingArtist ? (
              <div className="text-center py-10 animate-pulse text-blue-400 font-bold">Loading Artist Data...</div>
            ) : (
              <>
                <div className="flex flex-col items-center mb-6 border-b border-gray-800 pb-6">
                  <img 
                    src={selectedArtist.photo || "https://via.placeholder.com/150"} 
                    alt="Artist" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-blue-500 shadow-lg mb-4"
                  />
                  <h2 className="text-2xl font-bold">{selectedArtist.applicantName || selectedArtist.displayName || "Artist Profile"}</h2>
                  <p className="text-blue-400 text-sm font-bold uppercase tracking-widest mt-1">{selectedArtist.genre || "Musician"}</p>
                  <p className="text-gray-500 text-xs mt-1">📍 {selectedArtist.city || "Unknown City"}, {selectedArtist.state || ""}</p>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Instruments</h3>
                    <p className="text-gray-200 bg-gray-800 p-3 rounded-lg border border-gray-700">{selectedArtist.instruments || "Not specified"}</p>
                  </div>
                  <div>
                    <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Bio</h3>
                    <p className="text-gray-300 leading-relaxed bg-gray-800 p-3 rounded-lg border border-gray-700 max-h-32 overflow-y-auto">{selectedArtist.bio || "No bio provided."}</p>
                  </div>
                  {selectedArtist.social && (
                    <div>
                      <h3 className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Social Media</h3>
                      <a href={selectedArtist.social} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 break-all">
                        {selectedArtist.social}
                      </a>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setSelectedArtist(null)}
                  className="w-full mt-8 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Close Profile
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}