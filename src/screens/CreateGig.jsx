import { useState } from "react";
import { db } from "../config/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function CreateGig() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    venue: "",
    pay: "",
    date: "",
    startTime: "09:00",
    endTime: "10:00",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!currentUser) {
      setError("Please log in before posting a gig.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError("End time must be after start time.");
      return;
    }

    try {
      const [y, m, d] = formData.date.split("-").map(Number);
      const eventDate = new Date(y, m - 1, d);

      const gigPayload = {
        userId: currentUser.uid,
        title: formData.title,
        venue: formData.venue,
        pay: Number(formData.pay),
        date: eventDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        createdAt: new Date(),
      };

      // Public gig (everyone can see this in the feed)
      const gigRef = await addDoc(collection(db, "gigs"), gigPayload);

      // Personal calendar gig (only this user sees it on their calendar)
      await addDoc(collection(db, "calendarGigs"), {
        ...gigPayload,
        isFavorite: false,
        sourceGigId: gigRef.id,
      });

      navigate("/dashboard");
    } catch (error) {
      console.error("Error:", error);
      alert("Error adding gig.");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 px-4">
      <div className="w-full bg-gray-800 p-8 rounded-xl border border-gray-700">
        
        <h2 className="text-3xl font-semibold text-white mb-6 text-center">
          Post a New Gig
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="text-sm text-red-400 bg-red-950/30 border border-red-900 rounded-lg p-3">
              {error}
            </div>
          )}
          
          {/* Event Title */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Event Title
            </label>
            <input
              type="text"
              name="title"
              placeholder="Ex: Live at Blue Note"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Venue Name */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Venue Name
            </label>
            <input
              type="text"
              name="venue"
              placeholder="Ex: Madison Square Garden"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Start Time */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Start Time
            </label>
            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* End Time */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              End Time
            </label>
            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Pay */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Pay ($)
            </label>
            <input
              type="number"
              name="pay"
              placeholder="Ex: 450"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Date */}
          <div>
            <label className="text-sm text-gray-300 mb-1 block">
              Gig Date
            </label>
            <input
              type="date"
              name="date"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Submit Gig
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGig;
