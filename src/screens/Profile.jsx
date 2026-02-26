import { useEffect, useState } from "react";
import { auth, db } from "../config/firebase"; 
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateEmail } from "firebase/auth";

export default function Profile() {
  const user = auth.currentUser;

  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [msg, setMsg] = useState("");
  const [bio, setBio] = useState("")
  const [instruments, setIntruments] = useState("");
  const [social, setSocial] = useState("");
  const [photo, setPhoto] = useState("");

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
        setIntruments(data.instruments || "");
        setSocial(data.social || "");
        setPhoto(data.photo || "");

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
        { city, state },
        { merge: true }
      );

      setMsg("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      setMsg("Error updating profile. Try logging in again.");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-gray-800 p-8 rounded-xl border border-gray-700 text-white">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Profile</h1>

      {msg && (
        <div className="mb-4 p-3 rounded bg-blue-600 text-white text-center">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block mb-1 text-gray-300">Email</label>
          <input
            type="email"
            className="w-full p-2 rounded bg-gray-700 text-white"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-1 text-gray-300">City</label>
          <input
            type="text"
            className="w-full p-2 rounded bg-gray-700 text-white"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div>
          <label className="block mb-1 text-gray-300">State</label>
          <input
            type="text"
            className="w-full p-2 rounded bg-gray-700 text-white"
            value={state}
            onChange={(e) => setState(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 p-3 rounded font-semibold transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}
