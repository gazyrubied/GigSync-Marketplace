import { useNavigate } from "react-router-dom";

export default function SplashScreen() {
  const navigate = useNavigate();

const team = [
  { name: "Chase Tegtmeier McCracken", email: "chasedt@email.sc.edu" },
  { name: "Rondasha Bonds", email: "rgbonds@email.sc.edu" },
  { name: "Barbarnas Sumpter Jr", email: "bsumpter@email.sc.edu" },
  { name: "Gazy Rubied", email: "grubied@email.sc.edu" },
  { name: "Jack Lucania", email: "jlucania@email.sc.edu" },
];

  return (
    <div className="min-h-screen w-full bg-transparent overflow-x-hidden flex flex-col relative">
    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      <div className="flex flex-col items-center justify-center text-center px-6 pt-32 pb-24">
        <div className="max-w-3xl space-y-8 relative z-10 animate-fadeIn">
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

      <div className="max-w-4xl mx-auto w-full px-6 mb-24">
        <h2 className="text-2xl font-bold text-center text-white mb-8">See GigSync in Action</h2>
        
        <div className="relative w-full overflow-hidden rounded-2xl shadow-2xl border border-gray-700 bg-gray-900 pb-[56.25%] flex items-center justify-center group">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-black/40">
            <p className="font-bold text-lg tracking-widest uppercase">In Progress</p>
          </div>
        </div>
      </div>
    
      <div className="max-w-6xl mx-auto w-full px-6 pb-24">
        <h2 className="text-2xl font-bold text-center text-white mb-12">Everything you need to book and play</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg hover:border-blue-500 transition-colors">
            <div className="aspect-[4/3] bg-gray-900 rounded-lg mb-4 overflow-hidden">
              <img src="/images/calender-pic.png"alt="Gig Calendar" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-blue-400">One Unified Calendar</h3>
            <p className="text-gray-400 text-sm mt-2">Artists can track rehearsals and showtimes, while venues can manage their entire stage lineup in one place.</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg hover:border-blue-500 transition-colors">
            <div className="aspect-[4/3] bg-gray-900 rounded-lg mb-4 overflow-hidden">
              <img src="/images/live-feed.png" alt="Live Gig Feed" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-blue-400">The Local Gig Board</h3>
            <p className="text-gray-400 text-sm mt-2">Venues can post open slots in seconds. Artists can filter by pay and date to find the perfect show.</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700 shadow-lg hover:border-blue-500 transition-colors">
            <div className="aspect-[4/3] bg-gray-900 rounded-lg mb-4 overflow-hidden">
              <img src="/images/pay-tracker.png" alt="Gig Tracking & Analytics" className="w-full h-full object-cover object-top opacity-80 hover:opacity-100 transition-opacity" />
            </div>
            <h3 className="text-lg font-bold text-blue-400">Earnings & Application Tracking</h3>
            <p className="text-gray-400 text-sm mt-2">
              Monitor your pending applications, track your potential earnings, and manage your booked gigs all from a powerful financial dashboard.
            </p>
          </div>

        </div>
      </div>

      <footer className="w-full bg-gray-900 border-t border-gray-800 py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="text-center md:text-left">
            <h4 className="text-xl font-bold text-white tracking-wider">GigSync</h4>
          </div>

          <footer className="w-full bg-gray-900 border-t border-gray-800 py-10 mt-auto">
  <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">

    {/* LEFT */}
    <div className="text-gray-300 font-semibold">
      GigSync
    </div>

    {/* CENTER (TEAM) */}
    <div className="flex flex-col items-center text-sm text-gray-400">
      <p className="font-semibold text-gray-300 mb-3">The Team</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-center md:text-left">
        {team.map((member) => (
          <div key={member.email} className="flex flex-col">
            <span className="text-gray-300">{member.name}</span>
            <a
              href={`mailto:${member.email}`}
              className="text-xs text-gray-500 hover:text-white transition"
            >
              {member.email}
            </a>
          </div>
        ))}
      </div>
    </div>

    {/* RIGHT */}
    <div>
      <a
        href="https://github.com/your-repo"
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition"
      >
        View GitHub Repo
      </a>
    </div>

  </div>
</footer>

          <div>
            <a 
              href="https://github.com/SCCapstone/IronSpur" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:border-gray-500 rounded-lg text-white font-semibold transition-all"
            >
              View GitHub Repo
            </a>
          </div>

        </div>
      </footer>

    </div>
  );
}