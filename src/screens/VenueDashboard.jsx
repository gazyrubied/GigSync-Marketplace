import { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

function Dashboard() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const gigsRef = collection(db, 'gigs');
    const unsubscribe = onSnapshot(gigsRef, (snapshot) => {
      const gigList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setGigs(gigList);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Do you want to delete this gig?")) {
      try {
        await deleteDoc(doc(db, 'gigs', id));
      } catch (error) {
        console.error("Error deleting: ", error);
      }
    }
  };

  if (loading) {
    return <div className="text-center mt-20 text-xl text-white">Loading opportunities...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-3xl font-bold mb-8 text-center text-white">Available Gigs</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {gigs.map((gig) => (
          <div key={gig.id} className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:border-blue-500 transition duration-300">
            
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-blue-400 truncate">{gig.title}</h2>
              <span className="bg-green-900 text-green-300 text-xs font-bold px-2 py-1 rounded-full">
                ${gig.pay}
              </span>
            </div>

            <div className="text-gray-300 space-y-2 mb-4">
              <p className="flex items-center gap-2">
                <span className="text-gray-500">📍</span> {gig.venue}
              </p>
              <p className="flex items-center gap-2">
                <span className="text-gray-500">📅</span> 
                {gig.date?.toDate ? gig.date.toDate().toLocaleDateString() : gig.date}
              </p>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition text-sm font-semibold">
                Details
              </button>
              
              <button 
                onClick={() => handleDelete(gig.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition text-sm font-semibold"
              >
                Delete
              </button>
            </div>

          </div>
        ))}

        {gigs.length === 0 && (
          <p className="text-center text-gray-500 col-span-full">No gigs found.</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;