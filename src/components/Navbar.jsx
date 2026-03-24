import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { currentUser, logout } = useAuth(); // currentUser should now have a .role property
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">GigSync</Link>

        {/* Desktop Navigation */}
        <div className="navbar-desktop-menu">
          {currentUser ? (
            <>
              {/* Everyone sees Dashboard, Profile, and Calendar */}
              <Link to="/dashboard" className="navbar-link">Dashboard</Link>
              <Link to="/profile" className="navbar-link">Profile</Link>
              <Link to="/calendar" className="navbar-link">Calendar</Link>
              
              {/* ONLY Venues see the Post Gig link */}
              {currentUser.role === 'venue' && (
                <Link to="/create-gig" className="navbar-link">
                  Post Gig
                </Link>
              )}
              {currentUser?.role === 'artist' && (
              <Link to="/my-applications" className="hover:text-blue-400 transition">
              My Applications
            </Link>
)}

              <span className="navbar-user-email">{currentUser.email}</span>
              <button onClick={handleLogout} className="navbar-logout-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/signup" className="navbar-signup-button">Sign Up</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="navbar-mobile-toggle">
          ☰
        </button>
      </div>

      {/* Mobile Navigation (Updated with same role logic) */}
      <div className={`navbar-mobile-menu ${menuOpen ? "open" : ""}`}>
        {currentUser ? (
          <>
            <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="navbar-link">
              Dashboard
            </Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)} className="navbar-link">
              Profile
            </Link>
            
            {/* Conditional Mobile Link */}
            {currentUser.role === 'venue' && (
              <Link to="/create-gig" onClick={() => setMenuOpen(false)} className="navbar-link">
                Post Gig
              </Link>
            )}
            
            <Link to="/calendar" onClick={() => setMenuOpen(false)} className="navbar-link">
              Calendar
            </Link>
            <button onClick={handleLogout} className="navbar-mobile-logout-button">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={() => setMenuOpen(false)} className="navbar-link">Login</Link>
            <Link to="/signup" onClick={() => setMenuOpen(false)} className="navbar-mobile-signup-button">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;