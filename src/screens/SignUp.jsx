import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../config/firebase"; // Import 'db' to access Firestore
import { doc, setDoc } from "firebase/firestore"; // Import Firestore functions
import "./Auth.css";

export default function SignUp() {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [confirmPassword, setConfirmPassword] = useState(""); 
  const [role, setRole] = useState("artist"); // New state to capture User Role
  const [error, setError] = useState(""); 
  const [loading, setLoading] = useState(false); 
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Client-side validation (Existing)
    if (!email.trim()) { setError("Email is required"); return; }
    if (!validateEmail(email)) { setError("Please enter a valid email address"); return; }
    if (!password) { setError("Password is required"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        role: role,
        venueId: role === "venue" ? null : null, // placeholder for now
        createdAt: new Date(),
        displayName: "",
        city: "",
        state: ""
      });

      navigate("/dashboard");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("Email already in use.");
      } else {
        setError("Failed to create account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 px-4">
      <div className="auth-card">
        <h1 className="auth-app-title">GigSync</h1>
        <h2 className="auth-form-heading">Create Account</h2>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="form-fields">
          <div>
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              placeholder="you@example.com"
              disabled={loading}
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              placeholder="Minimum 6 characters"
              disabled={loading}
            />
          </div>

          <div>
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="form-input"
              placeholder="Re-enter your password"
              disabled={loading}
            />
          </div>

          <div>
            <label className="form-label">I am a:</label>
            <select 
              className="form-input" 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="artist">Artist (Finding Gigs)</option>
              <option value="venue">Venue Owner(Posting Gigs)</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have account? <Link to="/login" className="auth-link">Log in here</Link>
        </p>
      </div>
    </div>
  );
}