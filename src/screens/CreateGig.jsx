import { useState } from "react";
import { db } from "../config/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore"; 
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast"; 

function CreateGig() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    venue: "",
    pay: "",
    date: "",
    targetGenre: "",
    startTime: "09:00",
    endTime: "10:00",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      toast.error("Please log in before posting a gig.");
      return;
    }
    if (formData.startTime >= formData.endTime) {
      toast.error("End time must be after start time.");
      return;
    }

    setLoading(true); 
    const toastId = toast.loading("Posting your gig..."); 

    try {
      const [y, m, d] = formData.date.split("-").map(Number);
      const eventDate = new Date(y, m - 1, d);

      const gigPayload = {
        venueUid: currentUser.uid, 
        venueNumber: 0,            
        title: formData.title,
        venue: formData.venue,
        pay: Number(formData.pay),
        date: eventDate,
        targetGenre: formData.targetGenre,
        startTime: formData.startTime,
        endTime: formData.endTime,
        createdAt: serverTimestamp(), 
      };
      
      const gigRef = await addDoc(collection(db, "gigs"), gigPayload);

      await addDoc(collection(db, "calendarGigs"), {
        ...gigPayload,
        userId: currentUser.uid,
        isFavorite: false,
        sourceGigId: gigRef.id,
      });


      toast.success("Gig posted successfully!", { id: toastId });
      navigate("/dashboard");
      
    } catch (error) {
      console.error("Error adding gig:", error);
      toast.error("Failed to post gig. Please try again.", { id: toastId });
    } finally {
      setLoading(false); 
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 px-4">
      <div className="w-full bg-gray-800 p-8 rounded-xl border border-gray-700 shadow-2xl">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">
          Post a New Gig
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Event Title
            </label>
            <input
              type="text"
              name="title"
              placeholder="Ex: Friday Night Jazz"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading} 
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Target Artist Genre
            </label>
            <select
              name="targetGenre"
              value={formData.targetGenre}
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            >
              <option value="" disabled>Select Genre</option>
              <option value="Acoustic">Acoustic</option>
              <option value="Rock">Rock</option>
              <option value="Jazz">Jazz</option>
              <option value="Electronic">Electronic</option>
              <option value="Classical">Classical</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Venue Name
            </label>
            <input
              type="text"
              name="venue"
              placeholder="Ex: The Grand Hotel"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500"
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
                Start Time
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
                End Time
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
                Pay ($)
              </label>
              <input
                type="number"
                name="pay"
                placeholder="450"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
                Gig Date
              </label>
              <input
                type="date"
                name="date"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-gray-900 border border-gray-700 text-white"
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full font-bold py-4 rounded-xl transition-all shadow-lg transform hover:scale-[1.02] ${
              loading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500 text-white"
            }`}
          >
            {loading ? "Processing..." : "Submit Gig"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGig;