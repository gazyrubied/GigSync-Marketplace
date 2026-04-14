import { useAuth } from "../contexts/AuthContext";
// import { useNavigate } from "react-router-dom";
import GigFeed from "../components/GigFeed";

export default function ArtistDashboard() {
  useAuth();
  // const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 animate-fadeIn">
      


      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        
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