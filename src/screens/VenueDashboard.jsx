import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import GigFeed from "../components/GigFeed";
import VenueApplications from "../components/VenueApplications";
export default function VenueDashboard() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("gigs");

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-800">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2"></h1>
          <p className="text-sm text-gray-500">
            Logged in as <span className="text-gray-300 font-medium">
            {currentUser?.displayName || currentUser?.email}
          </span>
          </p>
        </div>
      </div>

      <div className="flex space-x-4 mb-8 bg-gray-900/50 p-2 rounded-2xl border border-gray-800 w-fit">
        <button
          onClick={() => setActiveTab("gigs")}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === "gigs"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
              : "text-gray-400 hover:text-white hover:bg-gray-800"
          }`}
        >
          My Posted Gigs
        </button>
        <button
          onClick={() => setActiveTab("inbox")}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === "inbox"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
              : "text-gray-400 hover:text-white hover:bg-gray-800"
          }`}
        >
          Applicant Review
        </button>
      </div>

      <div className="bg-gray-900/40 p-1 rounded-xl border border-gray-800">
        {activeTab === "gigs" ? <GigFeed mode="venue" /> : <VenueApplications />}
      </div>
    </div>
  );
}