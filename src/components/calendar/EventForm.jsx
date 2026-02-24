import { useState } from "react";

/**
 * Form to add a new gig to the calendar.
 * Collects title, venue, date, start time, end time, and star (favorite) flag.
 */
export default function EventForm({ onSubmit, saving = false }) {
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [pay, setPay] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !venue.trim() || !date || pay === "") {
      setError("Please fill in title, venue, pay, and date.");
      return;
    }

    if (startTime >= endTime) {
      setError("End time must be after start time.");
      return;
    }

    const payNumber = Number(pay);
    if (Number.isNaN(payNumber) || payNumber < 0) {
      setError("Pay must be a number (0 or greater).");
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        venue: venue.trim(),
        pay: payNumber,
        date,
        startTime,
        endTime,
        isFavorite,
      });

      setTitle("");
      setVenue("");
      setPay("");
      setDate("");
      setStartTime("09:00");
      setEndTime("10:00");
      setIsFavorite(false);
    } catch (err) {
      console.error("Error adding event:", err);
      setError("Failed to add event. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">Gig Title</label>
        <input
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          placeholder="Wedding, Bar Show, etc."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">Venue</label>
        <input
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          placeholder="Venue name"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
        />
      </div>

      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">Pay ($)</label>
        <input
          type="number"
          min="0"
          step="1"
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          placeholder="Ex: 450"
          value={pay}
          onChange={(e) => setPay(e.target.value)}
        />
      </div>

      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">Date</label>
        <input
          type="date"
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">Start Time</label>
        <input
          type="time"
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
        />
      </div>

      <div className="md:col-span-1">
        <label className="block text-sm mb-1 text-gray-300">End Time</label>
        <input
          type="time"
          className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
        />
      </div>

      <div className="md:col-span-1 flex items-end pb-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isFavorite}
            onChange={(e) => setIsFavorite(e.target.checked)}
            className="w-4 h-4 rounded accent-yellow-500"
          />
          <span className="text-sm text-gray-300">Star (Looking Forward To Gigs)</span>
        </label>
      </div>

      {error && (
        <div className="md:col-span-3 text-red-400 text-sm">{error}</div>
      )}

      <div className="md:col-span-3 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 rounded font-semibold"
        >
          {saving ? "Saving..." : "Add to Calendar"}
        </button>
      </div>
    </form>
  );
}
