import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="bg-gray-800 p-4 text-white">
      <div className="flex justify-between items-center max-w-6xl mx-auto">
        
        <Link to="/" className="text-xl font-bold">
          GigSync
        </Link>

        <div className="flex gap-6">
          <Link to="/dashboard" className="hover:text-blue-400">Dashboard</Link>
          <Link to="/create-gig" className="hover:text-blue-400">Post Gig</Link>
          <Link to="/login" className="hover:text-blue-400">Login</Link>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;