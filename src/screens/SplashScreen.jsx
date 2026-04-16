import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  return (

<div className="h-screen w-full max-w-none flex flex-col items-center justify-center text-center px-6 relative overflow-hidden">      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <div className="max-w-3xl space-y-8 relative z-10 animate-fadeIn -mt-36">
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight drop-shadow-lg">
          Welcome to <span className="text-blue-500">GigSync</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed font-medium">
          The all-in-one marketplace connecting talented musicians with local venues. 
          Browse available gigs, and start filling your calendar.
        </p>

        <div className="flex flex-col sm:flex-row gap-5 justify-center pt-8">
          <button 
            onClick={() => navigate("/signup")}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-10 rounded-xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transform hover:-translate-y-1"
          >
            Get Started
          </button>
          
          <button 
            onClick={() => navigate("/login")}
            className="bg-gray-800/80 hover:bg-gray-700 text-white border border-gray-700 font-bold py-4 px-10 rounded-xl transition-all backdrop-blur-sm transform hover:-translate-y-1"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}