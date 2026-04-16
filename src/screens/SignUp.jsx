import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../config/firebase"; 
import { doc, setDoc } from "firebase/firestore"; 
import toast from "react-hot-toast"; 

export default function SignUp() {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState(""); 
  const [confirmPassword, setConfirmPassword] = useState(""); 
  const [role, setRole] = useState("artist"); 
  const [loading, setLoading] = useState(false); 
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) { toast.error("Email is required"); return; }
    if (!validateEmail(email)) { toast.error("Please enter a valid email address"); return; }
    if (!password) { toast.error("Password is required"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (password !== confirmPassword) { toast.error("Passwords do not match"); return; }

    setLoading(true);
    
    const toastId = toast.loading("Creating your account...");

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        role: role,
        venueId: null, 
        createdAt: new Date(),
        displayName: "",
        city: "",
        state: ""
      });

      toast.success("Welcome to GigSync!", { id: toastId });
      navigate("/dashboard");
      
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        toast.error("Email already in use.", { id: toastId });
      } else {
        toast.error("Failed to create account. Please try again.", { id: toastId });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[80vh] flex flex-col items-center justify-center px-4 animate-fadeIn">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="w-full max-w-md bg-gray-800/60 backdrop-blur-xl p-10 rounded-2xl border border-gray-700 shadow-2xl shadow-blue-900/20 relative z-10">
        
        <h1 className="text-4xl font-black text-blue-500 tracking-tight text-center mb-2 drop-shadow-lg">
          GigSync
        </h1>
        <h2 className="text-xl text-white text-center mb-8">Create Account</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-900/80 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="you@example.com"
              disabled={loading}
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-900/80 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Minimum 6 characters"
              disabled={loading}
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-900/80 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Re-enter your password"
              disabled={loading}
            />
          </div>

          <div>
            <label className="text-sm font-bold text-gray-400 uppercase mb-1 block">
              I am a:
            </label>
            <select 
              className="w-full p-3 rounded-lg bg-gray-900/80 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            >
              <option value="artist">Artist (Finding Gigs)</option>
              <option value="venue">Venue Owner (Posting Gigs)</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className={`w-full font-bold py-3.5 rounded-xl transition-all shadow-lg transform hover:-translate-y-0.5 ${
              loading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            }`}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-blue-500 hover:text-blue-400 transition-colors">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}