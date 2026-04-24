import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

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
    <nav className="bg-[#0B1120]/80 backdrop-blur-md px-6 py-4 text-white sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        <Link to="/" className="text-2xl tracking-tighter hover:opacity-80 transition-opacity">
          <span className="font-black text-white">Gig</span>
          <span className="font-black text-blue-500">Sync</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex gap-6 items-center">
          {currentUser ? (
            <>
              <Link to="/dashboard" className="text-white transition-colors duration-300 hover:text-blue-400">Dashboard</Link>
              <Link to="/profile" className="text-white transition-colors duration-300 hover:text-blue-400">Profile</Link>
              <Link to="/calendar" className="text-white transition-colors duration-300 hover:text-blue-400">Calendar</Link>

              {currentUser.role === 'venue' && (
                <Link to="/create-gig" className="text-white transition-colors duration-300 hover:text-blue-400">
                  Post Gig
                </Link>
              )}
              {currentUser?.role === 'artist' && (
                <Link to="/my-applications" className="text-white transition-colors duration-300 hover:text-blue-400">
                  My Gigs
                </Link>
              )}

              <span className="text-gray-400 text-sm border-l border-gray-600 pl-4">{currentUser.email}</span>
              
              <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-md font-medium transition-colors duration-300 hover:bg-red-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white transition-colors duration-300 hover:text-blue-400">Login</Link>
              <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium transition-colors duration-300 hover:bg-blue-700">Sign Up</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setMenuOpen(!menuOpen)} 
          className="block md:hidden text-white text-2xl focus:outline-none"
        >
          ☰
        </button>
      </div>

      {/* Mobile Navigation */}

      <div className={`${menuOpen ? "block" : "hidden"} md:hidden mt-4 pb-4 border-t border-gray-700 pt-4`}>
        {currentUser ? (
          <div className="flex flex-col space-y-1">
            <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="block py-2 text-white transition-colors duration-300 hover:text-blue-400">
              Dashboard
            </Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)} className="block py-2 text-white transition-colors duration-300 hover:text-blue-400">
              Profile
            </Link>
            
            {currentUser.role === 'venue' && (
              <Link to="/create-gig" onClick={() => setMenuOpen(false)} className="block py-2 text-white transition-colors duration-300 hover:text-blue-400">
                Post Gig
              </Link>
            )}
            
            <Link to="/calendar" onClick={() => setMenuOpen(false)} className="block py-2 text-white transition-colors duration-300 hover:text-blue-400">
              Calendar
            </Link>

            <span className="text-gray-400 text-sm border-t border-gray-700 pt-3 mt-2 block">
              {currentUser.email}
            </span>

            <button onClick={handleLogout} className="w-full text-left bg-red-600 text-white px-4 py-2 rounded-md font-medium transition-colors duration-300 hover:bg-red-700 mt-3">
              Logout
            </button>
          </div>
        ) : (
          <div className="flex flex-col space-y-2">
            <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-white transition-colors duration-300 hover:text-blue-400">Login</Link>
            <Link to="/signup" onClick={() => setMenuOpen(false)} className="block bg-blue-600 text-white px-4 py-2 rounded-md font-medium text-center transition-colors duration-300 hover:bg-blue-700 mt-2">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;