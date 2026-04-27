import { useEffect, useState, useRef } from "react";
import { auth, db} from "../config/firebase"; 
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateEmail, updateProfile } from "firebase/auth"; 
import { useAuth } from "../contexts/AuthContext";

export default function Profile() {
  const { currentUser } = useAuth();
  const user = auth.currentUser;
  const fileInputRef = useRef(null);

  const [displayName, setDisplayName] = useState(""); 
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [msg, setMsg] = useState("");
  const [bio, setBio] = useState("");
  const [instruments, setInstruments] = useState(""); 
  const [social, setSocial] = useState(""); 
  const [capacity, setCapacity] = useState("");
  const [backline, setBackline] = useState(""); 
  const [photo, setPhoto] = useState("");
  const [paSystem, setPaSystem] = useState(""); 
  const [loadIn, setLoadIn] = useState("");      
  const [uploading] = useState(false);
  const [genre, setGenre] = useState("");
  const [address, setAddress] = useState("");
  

  useEffect(() => {
    if (!user) return;
    setEmail(user.email);
    setDisplayName(user.displayName || ""); 

    const userRef = doc(db, "users", user.uid);
    getDoc(userRef).then((snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        // Override with DB name if it exists
        if (data.displayName) setDisplayName(data.displayName); 
        setCity(data.city || "");
        setState(data.state || "");
        setBio(data.bio || "");
        setInstruments(data.instruments || "");
        setAddress(data.address || "");
        setSocial(data.social || "");
        setPhoto(data.photo || "");
        setCapacity(data.capacity || "");
        setBackline(data.backline || ""); 
        setPaSystem(data.paSystem || "");
        setLoadIn(data.loadIn || "");
        setGenre(data.genre || "");
      }
    });
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 800000) { 
      setMsg("Error: Image is too large! Please use a file under 800KB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result); 
      setMsg("Image processed. Hit Update Profile to save");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;
    setMsg("");

    try {
      if (email !== user.email) {
        await updateEmail(user, email);
      }
      
      if (displayName !== user.displayName) {
        await updateProfile(user, { displayName: displayName });
      }

      await setDoc(
        doc(db, "users", user.uid),
        { displayName, city, state, bio, instruments, genre, social, photo, capacity, backline, paSystem, loadIn, address },
        { merge: true }
      );

      setMsg("Profile updated successfully");
    } catch (error) {
      console.error(error);
      setMsg("Error updating profile. Try logging in again");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-gray-800/80 backdrop-blur-md p-10 rounded-xl border border-gray-700 shadow-2xl shadow-blue-900/30">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Profile</h1>
      
      {msg && (
        <div className={`mb-4 p-3 rounded text-white text-center font-medium ${msg.includes("Error") || msg.includes("Failed") ? "bg-red-600" : "bg-blue-600 animate-pulse"}`}>
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-col items-center mb-6">
          <div 
            className="relative cursor-pointer group"
            onClick={() => !uploading && fileInputRef.current.click()}
          >
            {photo ? (
              <img 
                src={photo} 
                alt="Profile" 
                className={`w-32 h-32 rounded-full object-cover border-4 ${uploading ? 'border-yellow-500 animate-spin' : 'border-blue-500'} mb-2 shadow-lg transition-all group-hover:brightness-75`}
              />
            ) : (
              <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center border-4 ${uploading ? 'border-yellow-500 animate-spin' : 'border-blue-500'} mb-2 shadow-inner shadow-2xl transition-all group-hover:brightness-75`}>
                <span className="text-5xl font-bold text-blue-400 opacity-80 uppercase">
                  {displayName ? displayName.charAt(0) : '?'}
                </span>
              </div>
            )}
            
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <span className="text-xs font-bold text-white bg-black/60 px-2 py-1 rounded uppercase tracking-wider">Edit</span>
            </div>
          </div>

          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept="image/*"
            onChange={handleImageChange}
          />
          
          <p className="text-gray-400 text-xs mt-1">
            {uploading ? "Uploading..." : "Click image to upload"}
          </p>
        </div>
        
        <div>
          <label className="block mb-1 text-gray-400 text-sm uppercase font-bold">
            {currentUser?.role === 'venue' ? 'Venue Name' : 'Artist / Band Name'}
          </label>
          <input 
            type="text" 
            className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" 
            value={displayName} 
            onChange={(e) => setDisplayName(e.target.value)} 
            maxLength={50}
            required
          />
        </div>

        <div className="mb-2">
          <label className="block mb-1 text-gray-400 text-sm uppercase font-bold">Email</label>
          <input 
            type="email" 
            className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            maxLength={50}
      
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 text-gray-400 text-sm uppercase font-bold tracking-widest">Street Address</label>
          <input 
            type="text" 
            className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" 
            value={address} 
            onChange={(e) => setAddress(e.target.value)} 
            placeholder="e.g. 123 Main St" 
            maxLength={50}

          />
        </div>
        
        <div className="flex gap-4 mb-6">
          <div className="flex-grow">
            <label className="block mb-1 text-gray-400 text-sm uppercase font-bold tracking-widest">City</label>
            <input 
              type="text" 
              className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none transition-colors" 
              value={city} 
              onChange={(e) => setCity(e.target.value)} 
            />
          </div>
          <div className="w-24">
            <label className="block mb-1 text-gray-400 text-sm uppercase font-bold tracking-widest">State</label>
            <input 
              type="text" 
              className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none transition-colors uppercase" 
              value={state} 
              onChange={(e) => setState(e.target.value)} 
              maxLength={2} 
              placeholder="SC" 
            />
          </div>
        </div>

        {currentUser?.role === 'artist' && (
          <div className="space-y-4 border-t border-gray-700 pt-6 mt-6">
            <h2 className="text-xl font-bold text-blue-400">Artist Showcase</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-gray-400 text-xs uppercase font-bold tracking-widest">Primary Genre</label>
                <select 
                  className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer" 
                  value={genre} 
                  onChange={(e) => setGenre(e.target.value)}
                  maxLength={50}
                >
                  <option value="">Select Genre</option>
                  <option value="Rock">Rock</option>
                  <option value="Jazz">Jazz</option>
                  <option value="Indie">Indie</option>
                  <option value="Pop">Pop</option>
                  <option value="Acoustic">Acoustic</option>
                  <option value="Metal">Metal</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 text-gray-400 text-xs uppercase font-bold tracking-widest">Instruments</label>
                <input type="text" className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none" value={instruments} onChange={(e) => setInstruments(e.target.value)} placeholder="e.g. Guitar" />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-gray-400 text-xs uppercase font-bold tracking-widest">Bio</label>
              <textarea className="w-full p-2 rounded bg-gray-700 h-24 focus:ring-1 focus:ring-blue-500 outline-none" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell your story..." />
            </div>
            <div>
              <input type="text" className="w-full p-2 rounded bg-gray-700 focus:ring-1 focus:ring-blue-500 outline-none" value={social} onChange={(e) => setSocial(e.target.value)} placeholder="Social Media URL" />
            </div>
          </div>
        )}

        {currentUser?.role === 'venue' && (
          <div className="space-y-4 border-t border-gray-700 pt-6 mt-6">
            <h2 className="text-xl font-bold text-blue-500">Venue Specs & Logistics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1 text-gray-300 text-sm">Max Capacity</label>
                <input 
                  type="number" 
                  className="w-full p-2 rounded bg-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                  value={capacity} 
                  onChange={(e) => setCapacity(e.target.value)} 
                  placeholder="e.g. 250" 
                />
              </div>
              <div>
                <label className="block mb-1 text-gray-300 text-sm">PA System</label>
                <input 
                  type="text" 
                  className="w-full p-2 rounded bg-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                  value={paSystem} 
                  onChange={(e) => setPaSystem(e.target.value)} 
                  placeholder="e.g. In-house PA, 16ch mixer" 
                />
              </div>
            </div>

            <div>
              <label className="block mb-1 text-gray-300 text-sm">Available Backline</label>
              <textarea 
                className="w-full p-2 rounded bg-gray-700 h-16 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                value={backline} 
                onChange={(e) => setBackline(e.target.value)} 
                placeholder="e.g. Drum kit (bring cymbals/snare), Bass Amp provided..." 
              />
            </div>

            <div>
              <label className="block mb-1 text-gray-300 text-sm">Load-in Instructions</label>
              <textarea 
                className="w-full p-2 rounded bg-gray-700 h-16 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" 
                value={loadIn} 
                onChange={(e) => setLoadIn(e.target.value)} 
                placeholder="e.g. Load in through the alley door behind the kitchen. Arrive 2 hours prior to set." 
              />
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={uploading}
          className={`w-full p-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 mt-6 shadow-lg ${uploading ? 'bg-gray-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'}`}
        >
          {uploading ? "Uploading Image..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
}