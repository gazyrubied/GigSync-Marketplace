import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import GigFeed from "../components/GigFeed";

export default function ArtistDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fadeIn">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-800">
        <div>
          {/* <h1 className="text-2xl font-bold text-white">Artist Dashboard</h1> */}
          <p className="text-sm text-gray-500 mt-1">
            Logged in as <span className="text-gray-300 font-medium">{currentUser?.email}</span>
          </p>
        </div>

      </div>


      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        
        <div className="bg-gray-800/30 border border-gray-700 p-6 rounded-lg hover:border-gray-500 transition-colors">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-2">Applications</h3>
          <button 
            onClick={() => navigate('/my-applications')}
            className="text-blue-500 hover:text-blue-400 text-sm font-bold flex items-center gap-1"
          >
            Open My Applications <span>&rarr;</span>
          </button>
        </div>

        <div className="bg-gray-800/30 border border-gray-700 p-6 rounded-lg hover:border-gray-500 transition-colors">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-2">Schedule</h3>
          <button 
            onClick={() => navigate('/calendar')}
            className="text-blue-500 hover:text-blue-400 text-sm font-bold flex items-center gap-1"
          >
            Open Calendar <span>&rarr;</span>
          </button>
        </div>

        <div className="bg-gray-800/30 border border-gray-700 p-6 rounded-lg hover:border-gray-500 transition-colors">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-2">Profile</h3>
          <button 
            onClick={() => navigate('/profile')}
            className="text-blue-500 hover:text-blue-400 text-sm font-bold flex items-center gap-1"
          >
            Edit Profile <span>&rarr;</span>
          </button>
        </div>

      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2">
        </div>
        
        <div className="bg-gray-900/40 p-1 rounded-xl border border-gray-800">
          <GigFeed mode="artist" />
        </div>
      </div>
      
    </div>
  );
}