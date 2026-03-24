import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import CreateGig from "./screens/CreateGig";
import Login from "./screens/Login";
import SignUp from "./screens/SignUp";
import Profile from "./screens/Profile";
import Calendar from "./screens/Calendar";
import ArtistDashboard from "./screens/ArtistDashboard";
import VenueDashboard from "./screens/VenueDashboard";
import GigDetails from "./screens/GigDetails";
import MyApplications from './screens/MyApplications';
import "./App.css";

function DashboardSelector() {
  const { currentUser, loading } = useAuth();

  if (loading) return <div className="text-center mt-20">Loading your profile...</div>;
  if (!currentUser) return <Navigate to="/login" />;
  return currentUser.role === 'venue' ? <VenueDashboard /> : <ArtistDashboard />;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <>
          <Toaster position="top-center" reverseOrder={false} />  
          
          <div className="min-h-screen w-full bg-gray-900 text-white">
            <Navbar />
            <main className="p-4 w-full max-w-7xl mx-auto">
              <Routes>
                <Route path="/create-gig" element={<CreateGig />} />
                <Route path="/post-gig" element={<CreateGig />} /> 
                
                <Route path="/dashboard" element={<DashboardSelector />} /> 
                <Route path="/my-applications" element={<MyApplications />} />
                <Route path="/gigs/:gigId" element={<GigDetails />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/calendar" element={<Calendar />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<SignUp />} />
                
                <Route path="/" element={
                  <div className="text-center mt-20">
                    <h2 className="text-4xl font-bold mb-4">Welcome to GigSync</h2>
                    <p className="text-gray-400">The premier Lexington/Columbia music network.</p>
                  </div>
                } />
              </Routes>
            </main>
          </div>
        </>
      </AuthProvider>
    </Router>
  );
}

export default App;