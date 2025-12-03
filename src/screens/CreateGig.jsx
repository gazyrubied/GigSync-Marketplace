import { useState } from "react";
import { db } from "../config/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function CreateGig() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    venue: "",
    pay: "",
    date: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await addDoc(collection(db, "gigs"), {
        title: formData.title,
        venue: formData.venue,
        pay: Number(formData.pay),
        date: formData.date,
      });

      navigate("/dashboard");
    } catch (error) {
      console.error("Error:", error);
      alert("Error adding gig.");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#0b1221] px-4">
      <div className="w-full max-w-md bg-gray-900/80 backdrop-blur-lg p-8 rounded-xl shadow-xl border border-gray-700">
        
        <h2 className="text-3xl font-semibold text-white mb-6 text-center">
          Post a New Gig
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          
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
            className="w-full bg-gradient-to-r from-green-500 via-green-600 to-green-700 text-white font-semibold py-3 rounded-full hover:opacity-90 transition-all shadow-lg"
          >
            Submit Gig
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGig;
