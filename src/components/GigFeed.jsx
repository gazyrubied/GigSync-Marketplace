import { useEffect, useMemo, useState } from "react";
import { db } from "../config/firebase";
import { format, parse } from 'date-fns';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { normalizeCalendarGig } from "../utils/calendarUtils";
import { useNavigate } from "react-router-dom"; 
import toast from "react-hot-toast"; 

function toDate(value) {
  if (!value) return null;
  if (value?.toDate) return value.toDate();
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(d) {
  return d ? d.toLocaleDateString() : "Unknown date";
}

function formatTimeRange(item) {
  const start = item.startTime ?? "09:00";
  const end = item.endTime ?? "10:00";

  const dummyDate = new Date();

  try {
    const startTimeParsed = parse(start, 'HH:mm', dummyDate);
    const endTimeParsed = parse(end, 'HH:mm', dummyDate);
    return `${format(startTimeParsed, 'h:mm a')} – ${format(endTimeParsed, 'h:mm a')}`;
  } catch (e) {
    console.error("Time formatting error:", e);
    return `${start} – ${end}`; 
  }
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function gigInDateRange(gigDate, preset) {
  if (preset === "any") return true;
  const gd = gigDate;
  if (!gd) return false;
  const start = startOfDay(new Date());
  const days = Number(preset);
  const rangeEnd = endOfDay(addDays(start, days));
  return gd >= start && gd <= rangeEnd;
}

export default function GigFeed({ mode }) {
  const { currentUser } = useAuth();
  const navigate = useNavigate(); 
  const [publicGigs, setPublicGigs] = useState([]);
  const [personalGigs, setPersonalGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("date");
  
  const [minPay, setMinPay] = useState(() => 
    Number(sessionStorage.getItem('gig_minPay')) || 0
  );
  const [maxPay, setMaxPay] = useState(() => 
    sessionStorage.getItem('gig_maxPay') || ""
  );
  const [dateRange, setDateRange] = useState(() => 
    sessionStorage.getItem('gig_dateRange') || "any"
  );
  const [timeOfDay, setTimeOfDay] = useState(() => 
    sessionStorage.getItem('gig_timeOfDay') || "any"
  );
  
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedGig, setSelectedGig] = useState(null);
  const [venueDetails, setVenueDetails] = useState(null);
  const [loadingVenue, setLoadingVenue] = useState(false);
  const [appliedGigIds, setAppliedGigIds] = useState(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    sessionStorage.setItem('gig_minPay', minPay);
    sessionStorage.setItem('gig_maxPay', maxPay);
    sessionStorage.setItem('gig_dateRange', dateRange);
    sessionStorage.setItem('gig_timeOfDay', timeOfDay);
  }, [minPay, maxPay, dateRange, timeOfDay]);

  useEffect(() => {
    const collectionName = mode === "artist-managed" ? "applications" : "gigs";
    const gigsRef = collection(db, collectionName);
    let q = gigsRef;

    if (mode === "venue" && currentUser) {
      q = query(gigsRef, where("venueUid", "==", currentUser.uid));
    } else if (mode === "artist-managed" && currentUser) {
      q = query(gigsRef, where("artistId", "==", currentUser.uid));
    }

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPublicGigs(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error loading gigs:", err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [currentUser, mode]);

  useEffect(() => {
    if (!currentUser) return;
    
    const q = query(
      collection(db, "applications"), 
      where("artistId", "==", currentUser.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      const ids = new Set(snap.docs.map(doc => doc.data().gigId));
      setAppliedGigIds(ids);
    });

    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      setPersonalGigs([]);
      return;
    }

    const ref = collection(db, "calendarGigs");
    const q = query(ref, where("userId", "==", currentUser.uid));
    const unsubPersonal = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => normalizeCalendarGig({ id: d.id, ...d.data() }));
        setPersonalGigs(list);
      },
      (err) => {
        console.error("Error loading personal calendar gigs:", err);
      }
    );

    return () => unsubPersonal();
  }, [currentUser]);

  const items = useMemo(() => {
    const claimedIds = new Set(
      personalGigs.map(g => String(g.sourceGigId || ""))
    );

    const pub = publicGigs
      .filter(g => !claimedIds.has(String(g.id)))
      .map((g) => ({ ...g, _source: "public" }));

    const personal = personalGigs.map((g) => ({ ...g, _source: "personal" }));

    let combined = [...personal, ...pub];

    combined = combined.filter((g) => {
      if (mode === 'artist-managed') return true;
      const pay = Number(g.pay ?? 0);
      if (minPay > 0 && pay < minPay) return false;
      if (maxPay !== "" && !Number.isNaN(Number(maxPay)) && pay > Number(maxPay)) {
        return false;
      }
      const gd = toDate(g.date);
      if (!gd) return false;
      
      const today = startOfDay(new Date());
      if (gd < today) return false;

      if (!gigInDateRange(gd, dateRange)) return false;

      if (timeOfDay !== "any") {
        const startStr = g.startTime ?? "09:00"; 
        
        let hour = parseInt(startStr.split(":")[0], 10);
        
        if (startStr.toLowerCase().includes("pm") && hour < 12) hour += 12;
        if (startStr.toLowerCase().includes("am") && hour === 12) hour = 0;

        if (timeOfDay === "morning" && (hour < 5 || hour >= 12)) return false;
        if (timeOfDay === "afternoon" && (hour < 12 || hour >= 17)) return false;
        if (timeOfDay === "evening" && (hour < 17 || hour >= 21)) return false;
        if (timeOfDay === "night" && (hour >= 5 && hour < 21)) return false;
      }

      return true;
    });

    combined.sort((a, b) => {
      if (sortBy === "pay") {
        return Number(b.pay || 0) - Number(a.pay || 0);
      }
      const aDate = toDate(a.date) ?? new Date(0);
      const bDate = toDate(b.date) ?? new Date(0);
      if (aDate - bDate !== 0) return aDate - bDate;
      const aTime = a.startTime ?? "00:00";
      const bTime = b.startTime ?? "00:00";
      return aTime.localeCompare(bTime);
    });

    return combined;
  }, [publicGigs, personalGigs, minPay, maxPay, dateRange, timeOfDay, sortBy, mode]);

  const stats = useMemo(() => {
    if (mode !== 'artist-managed') return { earned: 0, potential: 0, avg: 0, count: 0 };
    
    let earned = 0;
    let potential = 0;
    let totalCount = 0;
    let confirmedCount = 0;
    items.forEach(gig => {
      const gigPay = Number(gig.pay || 0);
      totalCount++;
      
      if (gig.status === 'confirmed') {
        earned += gigPay; 
        confirmedCount++;
      } else if (gig.status === 'pending' || gig.status === 'applied') {
        potential += gigPay; 
      }
    });

    const avg = confirmedCount > 0 ? Math.round(earned / confirmedCount) : 0;

    return { earned, potential, avg, count: totalCount };
  }, [items, mode]);

  const hasGigsBeforeFilter = useMemo(
    () => publicGigs.length + personalGigs.length > 0,
    [publicGigs, personalGigs]
  );

  const recommendations = useMemo(() => {
    const myGenre = currentUser?.genre || ""; 
    if (!myGenre) return []; 

    return publicGigs
      .filter(gig => gig.targetGenre === myGenre)
      .slice(0, 3); 
  }, [publicGigs, currentUser]); 

  const handleApply = async (gig) => {
    if (!currentUser) return toast.error("Please log in to apply");
    if (isSubmitting) return; 
    if (appliedGigIds.has(gig.id)) return toast.error("You already applied to this gig!");
    
    setIsSubmitting(true);
    const toastId = toast.loading("Sending application...",{ id: "apply-toast" });
    
    try {
      await addDoc(collection(db, "applications"), {
        gigId: gig.id,
        venueId: gig.venueUid || "", 
        artistId: currentUser.uid,
        artistName: currentUser.displayName || "Artist",
        status: "pending", 
        appliedAt: new Date(),
        gigTitle: gig.title,
        date: gig.date,
        venue: gig.venue,
        artistGenre: currentUser.genre || "Unspecified",
        artistInstruments: currentUser.instruments || "",
        artistSocial: currentUser.socialLink || "",
        pay: gig.pay,
        startTime: gig.startTime,
        endTime: gig.endTime
      });
      toast.success("Application sent!", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to send application", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

 const handleDelete = (item) => {
    const isPersonal = item._source === "personal";
    const collectionName = isPersonal 
      ? "calendarGigs" 
      : (mode === "artist-managed" ? "applications" : "gigs");

    toast((t) => (
      <div className="flex items-center gap-4 bg-gray-900 border border-red-500/30 p-3 rounded-2xl shadow-2xl w-max">
        
        <div className="flex flex-col shrink-0 pl-2">
          <p className="text-sm font-bold text-white whitespace-nowrap">Delete Item?</p>
          <p className="text-[10px] font-medium text-gray-400 mt-0.5 whitespace-nowrap">
            This action cannot be undone.
          </p>
        </div>
        
        <div className="flex items-center gap-2 border-l border-white/10 pl-4 shrink-0">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id); 
              const deleteToast = toast.loading("Removing...");
              try {
                await deleteDoc(doc(db, collectionName, item.id));
                if (selectedGig?.id === item.id) setSelectedGig(null);
                toast.success("Deleted", { id: deleteToast });
              } catch (err) {
                console.error("Delete error:", err);
                toast.error("Failed", { id: deleteToast });
              }
            }}
            className="px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors shadow-lg shadow-red-900/20"
          >
            Confirm
          </button>
        </div>
      </div>
    ), { 
      duration: Infinity, 
      position: 'bottom-center', 
      style: { background: 'transparent', boxShadow: 'none', padding: 0, border: 'none', maxWidth: '1000px'} 
    });
  };

  const handleViewDetails = async (gig) => {
    setSelectedGig(gig);
    setVenueDetails(null); 

    if (gig.venueUid) {
      setLoadingVenue(true);
      try {
        const venueDoc = await getDoc(doc(db, "users", gig.venueUid));
        if (venueDoc.exists()) {
          setVenueDetails(venueDoc.data());
        }
      } catch (error) {
        console.error("Error fetching venue details:", error);
      } finally {
        setLoadingVenue(false);
      }
    }
  };

  const handleExportCSV = () => {
    const financialGigs = items.filter(gig => gig.status === 'confirmed' || gig.status === 'pending' || gig.status === 'applied');

    if (financialGigs.length === 0) {
      toast.error("No gig history to export");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Date,Gig Title,Venue,Status,Pay ($)\n";

    financialGigs.forEach(gig => {
      const d = toDate(gig.date);
      const dateStr = d ? d.toLocaleDateString() : "Unknown";
      
      const cleanTitle = (gig.title || gig.gigTitle || "Untitled").replace(/,/g, ""); 
      const cleanVenue = (gig.venue || "Unknown Venue").replace(/,/g, "");
      const pay = Number(gig.pay || 0);

      csvContent += `"${dateStr}","${cleanTitle}","${cleanVenue}","${gig.status}","${pay}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "GigSync_income_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Income report downloaded");
  };

  
  if (loading) return <div className="text-center mt-20 text-white">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto pt-6 px-4 pb-4">
      <h1 className="text-4xl font-bold mb-8 text-center text-white">
        {mode === 'venue' ? 'Managed Gigs' : mode === 'artist-managed' ? 'My Applications' : 'Gig Feed'}
      </h1>

      {mode === 'artist-managed' && (
        <div className="mb-8">
          {/* artist can generate csv for income from gigs */}
          <div className="flex justify-between items-end mb-4 pr-2">
            <h2 className="text-xl font-bold text-white tracking-wide">Financial Overview</h2>
            
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-emerald-500 text-xs font-bold uppercase tracking-widest px-1 py-2 rounded-lg border border-emerald-500/30 transition-colors shadow-lg active:scale-95"
            >
              <span>📊</span> export csv
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-emerald-900/10 border border-emerald-500/30 rounded-2xl shadow-sm">
              <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">Confirmed Pay</p>
              <h2 className="text-3xl font-bold text-white mt-1">
                ${stats.earned.toLocaleString()}
              </h2>
            </div>

            <div className="p-5 bg-blue-900/10 border border-blue-500/30 rounded-2xl shadow-sm">
              <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Avg Pay Per Gig</p>
              <h2 className="text-3xl font-bold text-white mt-1">
                ${stats.avg.toLocaleString()}
              </h2>
            </div>
            
            <div className="p-5 bg-amber-900/10 border border-amber-500/30 rounded-2xl shadow-sm">
              <p className="text-amber-400 text-[10px] font-black uppercase tracking-widest">Potential Pay</p>
              <h2 className="text-3xl font-bold text-white mt-1">
                ${stats.potential.toLocaleString()}
              </h2>
            </div>
          </div>
        </div>
      )}

      {mode === 'artist' && recommendations.length > 0 && (
        <div className="mb-10 p-6 bg-gray-900/40 rounded-3xl">
          <div className="flex items-center gap-3 mb-5 ml-2">
          <div className="w-1 h-4 bg-blue-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
          <h2 className="text-sm font-black tracking-widest text-blue-400">
              Gigs Suggested for you
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map(gig => (
              <div key={gig.id} className="bg-gray-900/50 p-4 rounded-2xl border border-white/5">
                <h3 className="text-white font-bold text-sm truncate">{gig.title}</h3>
                <p className="text-blue-500 text-[10px] font-bold mt-1">{gig.targetGenre}</p>
                <button 
                  onClick={() => handleViewDetails(gig)}
                  className="mt-3 w-full py-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-lg uppercase transition-transform active:scale-95"
                >
                  View Match
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`mb-10 px-6 rounded-3xl bg-gray-900/40 border border-white/10 backdrop-blur-md shadow-2xl transition-all duration-300 ${filtersOpen ? 'py-6' : 'py-4'}`}>
        <div className={`flex items-center justify-between ${filtersOpen ? 'mb-4' : ''}`}>
          <button 
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-1.5 h-6 bg-blue-600 rounded-full group-hover:bg-blue-400 transition-colors"></div>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 group-hover:text-white transition-colors flex items-center gap-2">
              {mode === 'artist-managed' ? 'Sort Applications' : 'Search Filters'}
              <span className={`transform transition-transform duration-300 ${filtersOpen ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </h2>
          </button>
          
          {mode !== 'artist-managed' && filtersOpen && (
            <button
              onClick={() => { setMinPay(0); setMaxPay(""); setDateRange("any"); setTimeOfDay("any"); }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-bold uppercase tracking-wider px-4 py-2 rounded-lg transition-colors shadow-md active:scale-95"
            >
              Clear 
            </button>
          )}
        </div>

        {filtersOpen && (
          <div className="mt-6 border-t border-white/5 pt-6">
            {mode === 'artist-managed' ? (
              <div className="flex items-center">
                <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 h-[42px] w-full max-w-sm">
                  <button 
                    onClick={() => setSortBy("date")}
                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${sortBy === 'date' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    Sort by Date
                  </button>
                  <button 
                    onClick={() => setSortBy("pay")}
                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${sortBy === 'pay' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    Sort by Pay
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Min Pay</label>
                  <select
                    value={minPay}
                    onChange={(e) => setMinPay(Number(e.target.value))}
                    className="w-full bg-gray-950/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all cursor-pointer"
                  >
                    <option value={0}>Any Amount</option>
                    {[50, 100, 200, 500].map(val => <option key={val} value={val}>${val}+</option>)}
                  </select>
                  <button
                    onClick={() => minPay === 100 ? setMinPay(0) : setMinPay(100)}
                    className={`mt-2 px-3 py-1 w-full rounded-lg text-[10px] font-bold border transition-all ${minPay === 100 ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                  >
                    $100+ GIGS
                  </button>
                </div>

                <div className="space-y-1.5 flex flex-col h-full">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Max Pay</label>
                  <select
                    value={maxPay}
                    onChange={(e) => setMaxPay(e.target.value)}
                    className="w-full bg-gray-950/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="">No Limit</option>
                    {[100, 200, 500, 1000].map(val => <option key={val} value={val}>Up to ${val}</option>)}
                  </select>
                  <button
                    onClick={() => maxPay === 100 ? setMaxPay("") : setMaxPay(100)}
                    className={`mt-auto px-3 py-1 w-full rounded-lg text-[10px] font-bold border transition-all ${maxPay === 100 ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                  >
                    UNDER $100
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Timeframe</label>
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="w-full bg-gray-950/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="any">Any Time</option>
                    <option value="7">Next 7 Days</option>
                    <option value="30">Next 30 Days</option>
                  </select>
                  <button
                    onClick={() => dateRange === '7' ? setDateRange("any") : setDateRange("7")}
                    className={`mt-2 px-3 py-1 w-full rounded-lg text-[10px] font-bold border transition-all ${dateRange === '7' ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                  >
                    THIS WEEK
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">Time of Day</label>
                  <select
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value)}
                    className="w-full bg-gray-950/50 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="any">Any Time</option>
                    <option value="morning">Morning (Before 12pm)</option>
                    <option value="afternoon">Afternoon (12pm - 5pm)</option>
                    <option value="evening">Evening (5pm - 9pm)</option>
                    <option value="night">Night (After 9pm)</option>
                  </select>
                  <button
                    onClick={() => timeOfDay === 'evening' ? setTimeOfDay("any") : setTimeOfDay("evening")}
                    className={`mt-2 px-3 py-1 w-full rounded-lg text-[10px] font-bold border transition-all ${timeOfDay === 'evening' ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                  >
                    EVENING GIGS
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 text-center block">Sort Results</label>
                  <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 h-[42px]">
                    <button 
                      onClick={() => setSortBy("date")}
                      className={`flex-1 rounded-lg text-xs font-bold transition-all ${sortBy === 'date' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Date
                    </button>
                    <button 
                      onClick={() => setSortBy("pay")}
                      className={`flex-1 rounded-lg text-xs font-bold transition-all ${sortBy === 'pay' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Pay
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-20 p-10 bg-gray-800/50 border-2 border-dashed border-gray-700 rounded-3xl text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            {hasGigsBeforeFilter ? "No matching gigs" : "No Gigs Found"}
          </h2>
          <p className="text-gray-400 max-w-sm mb-8">
            {hasGigsBeforeFilter
              ? "Try widening your pay range or date window, or clear filters to see all gigs."
              : mode === "venue"
                ? "You haven't posted any gigs yet"
                : mode === "artist-managed"
                  ? "You haven't applied to any gigs yet"
                  : "There are no gigs available right now. Check back later for new opportunities!"}
          </p>

          {hasGigsBeforeFilter && (
            <button
              type="button"
              onClick={() => {
                setMinPay(0);
                setMaxPay("");
                setDateRange("any");
                setTimeOfDay("any");
              }}
              className="mb-8 rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Clear filters
            </button>
          )}
          
          {mode === 'venue' && (
            <button 
              onClick={() => navigate("/create-gig")}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg transform hover:scale-105"
            >
              Post Your First Gig
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((gig) => {
            const d = toDate(gig.date);
            const isPersonal = gig._source === "personal";

            return (
              <div key={`${gig._source}-${gig.id}`} className="bg-gray-800/80 p-6 rounded-xl border border-white/5 hover:border-white/20 hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4 gap-3">
                    <div className="flex flex-col flex-1 min-w-0">
                      <h2 className="text-xl font-bold text-blue-400 truncate">
                        {isPersonal && gig.isFavorite ? "★ " : ""}{gig.title || gig.gigTitle}
                      </h2>
                      {mode === 'artist' && appliedGigIds.has(gig.id) && (
                        <span className="w-fit mt-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-md bg-blue-600/20 text-blue-400 border border-blue-500/30">
                          Applied
                        </span>
                      )}
                      {mode === 'artist-managed' && (
                        <span className={`w-fit mt-1 text-[10px] uppercase font-black px-2 py-0.5 rounded-md ${
                          gig.status === 'confirmed' ? 'bg-green-600 text-white' : 
                          gig.status === 'declined' ? 'bg-red-600 text-white' : 'bg-yellow-500 text-black'
                        }`}>
                          {gig.status || 'pending'}
                        </span>
                      )}
                    </div>
                    <span className="bg-gray-700 text-gray-200 text-xs font-bold px-2 py-1 rounded-full">${gig.pay}</span>
                  </div>

                  <div className="text-gray-300 space-y-1 mb-4 text-sm">
                    <p>📍 {gig.venue}</p>
                    <p>📅 {formatDate(d)}</p>
                    <p>⏰ {formatTimeRange(gig)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                  <button 
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-sm font-semibold transition-colors" 
                    onClick={() => handleViewDetails(gig)}
                  >
                    Details
                  </button>

                  {/* artist can only delete non accepted gigs*/}
                  {(isPersonal || (mode === 'venue' && currentUser?.uid === gig.venueUid) || mode === 'artist-managed') && 
                   !(mode === 'artist-managed' && gig.status === 'confirmed') && (
                    <button 
                      onClick={() => handleDelete(gig)} 
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          
          {mode === 'venue' && (
            <button
              onClick={() => navigate("/create-gig")}
              className="group flex flex-col items-center justify-center min-h-[250px] bg-gray-800/30 border-2 border-dashed border-gray-600 rounded-xl hover:border-blue-500 hover:bg-gray-800/50 transition-all cursor-pointer"
            >
              <div className="h-16 w-16 mb-4 rounded-full bg-gray-700 group-hover:bg-blue-600 flex items-center justify-center transition-colors shadow-lg">
                <span className="text-3xl font-black text-gray-400 group-hover:text-white transition-colors">
                  +
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-400 group-hover:text-white transition-colors">
                Post New Gig
              </h3>
            </button>
          )}

        </div>
      )}
      
      {selectedGig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 animate-fadeIn">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 max-w-lg w-full shadow-2xl text-white max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-blue-400 mb-2">{selectedGig.title || selectedGig.gigTitle}</h2>
            
            <div className="flex items-center gap-3 mb-6">
              <p className="text-gray-400">{selectedGig.venue} • ${selectedGig.pay}</p>
              {!loadingVenue && venueDetails && (
                <button 
                  onClick={() => {
                    setSelectedGig(null);
                    navigate(`/venue/${selectedGig.venueUid}`); 
                  }}
                  className="bg-gray-700 hover:bg-gray-600 text-xs text-white px-3 py-1 rounded-full font-bold transition"
                >
                  View Venue Profile
                </button>
              )}
            </div>
            
            <div className="space-y-4 text-gray-300 mb-6 border-t border-gray-700 pt-6">
              <div className="grid grid-cols-2 gap-4">
                <p><span className="text-gray-500 font-bold uppercase text-xs block">Date</span> {formatDate(toDate(selectedGig.date))}</p>
                <p><span className="text-gray-500 font-bold uppercase text-xs block">Time</span> {formatTimeRange(selectedGig)}</p>
              </div>
              <p>
                <span className="text-gray-500 font-bold uppercase text-xs block">Looking for</span> 
                {selectedGig.targetGenre || "Any genre / Open to all"}
              </p>
            </div>

            <div className="mb-8 border-t border-gray-700 pt-6">              
              {loadingVenue ? (
                <p className="text-gray-500 text-sm animate-pulse">Loading venue specs...</p>
              ) : venueDetails ? (
                <div className="space-y-3 text-sm text-gray-300 bg-gray-900/50 p-4 rounded-lg">
                  {venueDetails.capacity && (
                    <p><span className="text-gray-500 font-bold mr-2">CAPACITY:</span> {venueDetails.capacity}</p>
                  )}
                  {venueDetails.paSystem && (
                    <p><span className="text-gray-500 font-bold mr-2">PA SYSTEM:</span> {venueDetails.paSystem}</p>
                  )}
                  {venueDetails.backline && (
                    <p><span className="text-gray-500 font-bold mr-2">BACKLINE:</span> {venueDetails.backline}</p>
                  )}
                  {venueDetails.loadIn && (
                    <p><span className="text-gray-500 font-bold mr-2">LOAD-IN:</span> {venueDetails.loadIn}</p>
                  )}
                  {!venueDetails.capacity && !venueDetails.paSystem && !venueDetails.backline && !venueDetails.loadIn && (
                    <p className="text-gray-500 italic">No technical specifications provided by this venue.</p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm italic">Venue details unavailable.</p>
              )}
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedGig(null)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 py-3 rounded-xl font-bold transition text-sm text-white"
              >
                Close
              </button>
             {mode === 'artist' && (
                <button 
                  onClick={() => handleApply(selectedGig)}
                  disabled={isSubmitting || appliedGigIds.has(selectedGig?.id)}
                  className={`flex-1 py-3 rounded-xl font-bold transition text-sm text-white ${
                    (isSubmitting || appliedGigIds.has(selectedGig?.id))
                      ? "bg-gray-600 cursor-not-allowed" 
                      : "bg-blue-600 hover:bg-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                  }`}
                >
                  {appliedGigIds.has(selectedGig?.id) 
                    ? "Already Applied" 
                    : (isSubmitting ? "Sending..." : "Apply Now")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}