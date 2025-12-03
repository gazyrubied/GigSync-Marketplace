import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Navbar from "./components/Navbar";
import SignUp from "./screens/SignUp";
import Login from "./screens/Login";
import "./App.css";

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app-main-container">
          <Navbar />

          <div className="app-content-wrapper">
            <Routes>
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <h2 className="welcome-heading">Welcome to GigSync</h2>
                }
              />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
