import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom"; 
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../config/firebase";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  const { currentUser } = useAuth();

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Logging In...");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.dismiss();
      toast.success("Welcome Back", {id: toastId});
      navigate("/dashboard");
    } catch (err) {
      toast.dismiss();
      if (err.code === "auth/invalid-credential") {
        toast.error("Invalid email or password");
      } else if (err.code === "auth/user-not-found") {
        toast.error("No account found with this email");
      } else if (err.code === "auth/wrong-password") {
        toast.error("Incorrect password");
      } else {
        toast.error("Login failed. Please try again.");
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
        <h2 className="text-xl text-white text-center mb-9">Welcome Back</h2>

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
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className={`w-full font-bold py-3.5 rounded-xl transition-all shadow-lg transform hover:-translate-y-0.5 ${
              loading ? "bg-gray-600 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]"
            }`}
          >
            {loading ? "Logging in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link to="/signup" className="font-bold text-blue-500 hover:text-blue-400 transition-colors">
            Sign up here
          </Link>
        </p>
      </div>
    </div>
  );
}