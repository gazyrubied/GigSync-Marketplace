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
import Message from "./screens/Message";
import MyApplications from './screens/MyApplications';
import VenueProfile from "./screens/VenueProfile";
import SplashScreen from "./screens/SplashScreen"; 
import "./App.css";

function DashboardSelector() {
  const { currentUser, loading } = useAuth();

  if (loading) return <div className="text-center mt-20">Loading your profile...</div>;
  if (!currentUser) return <Navigate to="/login" />;
  return currentUser.role === 'venue' ? <VenueDashboard /> : <ArtistDashboard />;
}

function HomeSelector() {
  const { currentUser, loading } = useAuth();
  
  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (currentUser) return <Navigate to="/dashboard" />;
  return <SplashScreen />; 
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <>
          <Toaster 
            position="bottom-center" 
            reverseOrder={false} 
            toastOptions={{
              style: {
                borderRadius: '9999px',
                background: '#111827', 
                color: '#fff',
                border: '1px solid #374151', 
                padding: '8px 16px',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5)',
              },
            padding: '12px 24px',      
            minWidth: '280px',         
            justifyContent: 'center',
            success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#1f2937',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444', 
                  secondary: '#1f2937',
                },
              },
            }}
          />  
          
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
                <Route path="/messages" element={<Message />} />
                <Route path="/splashscreen" element={<SplashScreen />} />
                <Route path="/venue/:id" element={<VenueProfile />} />                
                <Route path="/" element={<HomeSelector />} />
              </Routes>
            </main>
          </div>
        </>
      </AuthProvider>
    </Router>
  );
}

export default App;