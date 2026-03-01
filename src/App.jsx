import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext"; // Import useAuth
import Navbar from "./components/Navbar";
import CreateGig from "./screens/CreateGig";
import Login from "./screens/Login";
import SignUp from "./screens/SignUp";
import Profile from "./screens/Profile";
import Calendar from "./screens/Calendar";
import ArtistDashboard from "./screens/ArtistDashboard";
import VenueDashboard from "./screens/VenueDashboard";
import GigDetails from "./screens/GigDetails";
import "./App.css";

function DashboardSelector() {
  const { currentUser, loading } = useAuth();

  if (loading) return <div>Loading your profile...</div>;
  if (!currentUser) return <Login />;
  console.log("Current User Role:", currentUser.role); 

  return currentUser.role === 'venue' ? <VenueDashboard /> : <ArtistDashboard />;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen w-full bg-gray-900 text-white">
          <Navbar />
          <div className="p-4 w-full max-w-7xl mx-auto">
            <Routes>
              <Route path="/create-gig" element={<CreateGig />} />
              <Route path="/dashboard" element={<DashboardSelector />} /> 
              <Route path="/gigs/:gigId" element={<GigDetails />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/" element={<h2 className="text-center mt-10 text-2xl">Welcome to GigSync</h2>} />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;