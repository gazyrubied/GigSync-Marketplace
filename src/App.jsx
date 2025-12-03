import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import CreateGig from "./screens/CreateGig";
import Dashboard from "./screens/Dashboard";
import Login from "./screens/Login";
import SignUp from "./screens/SignUp";
import Profile from "./screens/Profile"

// 1. Import the AuthProvider
import { AuthProvider } from "./contexts/AuthContext"; 

import "./App.css";

function App() {
  return (
    <Router>
      {/* 2. Wrap EVERYTHING inside AuthProvider */}
      <AuthProvider>
        
        <div className="min-h-screen w-full bg-gray-900 text-white">
          <Navbar />
          <div className="p-4 w-full max-w-7xl mx-auto">
            <Routes>
              
              <Route path="/create-gig" element={<CreateGig />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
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