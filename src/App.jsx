import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar'; 
import CreateGig from './screens/CreateGig';
import Dashboard from './screens/Dashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900 text-white">
        
        <Navbar />

        <div className="p-4 w-full max-w-4xl mx-auto">
          <Routes>
            <Route path="/create-gig" element={<CreateGig />} />
            
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<h2>Login Page</h2>} />
            <Route path="/" element={<h2>Home Page</h2>} />
          </Routes>
        </div>

      </div>
    </Router>
  );
}

export default App;