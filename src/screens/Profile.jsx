import { useEffect, useState } from "react";
import { auth, db } from "../config/firebase"; 
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateEmail } from "firebase/auth";
import { useAuth } from "../contexts/AuthContext";

export default function Profile() {
  const { currentUser } = useAuth();
  const user = auth.currentUser;

  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [msg, setMsg] = useState("");
  const [bio, setBio] = useState("");
  const [instruments, setInstruments] = useState(""); 
  const [social, setSocial] = useState("");
  const [photo, setPhoto] = useState(""); 
  const [capacity, setCapacity] = useState("");
  const [backline, setBackline] = useState(""); 

  useEffect(() => {
    if (!user) return;
    setEmail(user.email);

    const userRef = doc(db, "users", user.uid);
    getDoc(userRef).then((snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setCity(data.city || "");
        setState(data.state || "");
        setBio(data.bio || "");
        setInstruments(data.instruments || "");
        setSocial(data.social || "");
        setPhoto(data.photo || "");
        setCapacity(data.capacity || "");
        setBackline(data.backline || ""); 
      }
    });
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;
    setMsg("");

    try {
      if (email !== user.email) {
        await updateEmail(user, email);
      }

      await setDoc(
        doc(db, "users", user.uid),
        { city, state, bio, instruments, social, photo, capacity, backline },
        { merge: true }
      );

      setMsg("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      setMsg("Error updating profile. Try logging in again.");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-gray-800 p-8 rounded-xl border border-gray-700 text-white shadow-2xl">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Profile</h1>
      {msg && <div className="mb-4 p-3 rounded bg-blue-600 text-white text-center font-medium animate-pulse">{msg}</div>}

      <form onSubmit={handleSave} className="space-y-4">
        
        <div className="flex flex-col items-center mb-6">
          <img 
            src={photo || "https://via.placeholder.com/150"} 
            alt="Profile" 
            className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 mb-2 shadow-lg"
          />
          <input 
            type="text" 
            placeholder="Profile Photo URL"
            className="w-full p-2 rounded bg-gray-700 text-sm"
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 text-gray-400 text-sm uppercase font-bold">Email</label>
            <input type="email" className="w-full p-2 rounded bg-gray-700" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <div className="flex-grow">
              <label className="block mb-1 text-gray-400 text-sm uppercase font-bold">City</label>
              <input type="text" className="w-full p-2 rounded bg-gray-700" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="w-20">
              <label className="block mb-1 text-gray-400 text-sm uppercase font-bold">State</label>
              <input type="text" className="w-full p-2 rounded bg-gray-700" value={state} onChange={(e) => setState(e.target.value)} />
            </div>
          </div>
        </div>

        {currentUser?.role === 'artist' && (
          <div className="space-y-4 border-t border-gray-700 pt-6 mt-6">
            <h2 className="text-xl font-bold text-blue-400">Artist Showcase</h2>
            <div>
              <label className="block mb-1 text-gray-300">Instruments Played</label>
              <input type="text" className="w-full p-2 rounded bg-gray-700" value={instruments} onChange={(e) => setInstruments(e.target.value)} placeholder="e.g. Guitar, Vocals" />
            </div>
            <div>
              <label className="block mb-1 text-gray-300">Bio</label>
              <textarea className="w-full p-2 rounded bg-gray-700 h-24" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell your story..." />
            </div>
            <div>
              <label className="block mb-1 text-gray-300">Social Media / Portfolio Link</label>
              <input type="text" className="w-full p-2 rounded bg-gray-700" value={social} onChange={(e) => setSocial(e.target.value)} placeholder="Instagram or Spotify URL" />
            </div>
          </div>
        )}

        {currentUser?.role === 'venue' && (
          <div className="space-y-4 border-t border-gray-700 pt-6 mt-6">
            <h2 className="text-xl font-bold text-blue-500">Venue Spec</h2>
            <div>
              <label className="block mb-1 text-gray-300">Max Capacity</label>
              <input type="number" className="w-full p-2 rounded bg-gray-700" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 250" />
            </div>
            <div>
              <label className="block mb-1 text-gray-300">Available Equipment</label>
              <textarea 
                className="w-full p-2 rounded bg-gray-700 h-24" 
                value={backline} 
                onChange={(e) => setBackline(e.target.value)} 
                placeholder="List available gear ..." 
              />
            </div>
          </div>
        )}

        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 p-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 mt-6 shadow-lg">
          Update Profile
        </button>
      </form>
    </div>
  );
}