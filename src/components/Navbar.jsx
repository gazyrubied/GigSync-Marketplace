import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./Navbar.css";

function Navbar() {
  const { currentUser, logout } = useAuth();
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
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          GigSync
        </Link>

        {/* Desktop Navigation */}
        <div className="navbar-desktop-menu">
          {currentUser ? (
            <>
              <Link to="/dashboard" className="navbar-link">
                Dashboard
              </Link>

              <Link to="/profile" className="navbar-link">
              Profile
              </Link>

              <Link to="/create-gig" className="navbar-link">
                Post Gig
              </Link>

              <Link to="/calendar" className="navbar-link">
                Calendar
              </Link>
              <span className="navbar-user-email">{currentUser.email}</span>
              <button onClick={handleLogout} className="navbar-logout-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/signup" className="navbar-signup-button">
                Sign Up
              </Link>
            </>
            
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="navbar-mobile-toggle"
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`navbar-mobile-menu ${menuOpen ? "open" : ""}`}>
        {currentUser ? (
          <>
            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className="navbar-link"
            >
              Profile
            </Link>

            <Link
              to="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="navbar-link"
            >
              Dashboard
            </Link>
            <Link
              to="/create-gig"
              onClick={() => setMenuOpen(false)}
              className="navbar-link"
            >
              Post Gig
            </Link>
            
            <Link
              to="/calendar"
              onClick={() => setMenuOpen(false)}
              className="navbar-link"
            >
              Calendar
            </Link>
            <div className="navbar-mobile-user-email">{currentUser.email}</div>
            <button
              onClick={handleLogout}
              className="navbar-mobile-logout-button"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="navbar-link"
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="navbar-mobile-signup-button"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
