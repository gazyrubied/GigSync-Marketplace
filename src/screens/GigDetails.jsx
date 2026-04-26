import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../config/firebase";

export default function GigDetails() {
  const { gigId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [userReady, setUserReady] = useState(false);
  const [gig, setGig] = useState(null);
  
  const [venueDetails, setVenueDetails] = useState(null);
  
  const [err, setErr] = useState("");

  const [checkingApplied, setCheckingApplied] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");

  const [, setUid] = useState(null);

  const appDocRef = useCallback(
    (userId) => doc(db, "gigs", gigId, "applications", userId),
    [gigId]
  );

  useEffect(() => {
    let cancelled = false;

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (cancelled) return;

      if (!user) {
        setUserReady(false);
        setUid(null);
        setLoading(false);
        setErr("Please log in to view gig details.");
        return;
      }

      setUserReady(true);
      setUid(user.uid);
      setLoading(true);
      setErr("");
      setApplyMsg("");
      setAlreadyApplied(false);

      try {
        const snap = await getDoc(doc(db, "gigs", gigId));
        if (!snap.exists()) {
          if (!cancelled) {
            setGig(null);
            setErr("Gig not found (it may have been deleted).");
            setLoading(false);
          }
          return;
        }

        const gigData = { id: snap.id, ...snap.data() };
        
        if (!cancelled) {
          setGig(gigData);
          setLoading(false);
        }

        if (gigData.venueUid) {
          const venueSnap = await getDoc(doc(db, "users", gigData.venueUid));
          if (venueSnap.exists() && !cancelled) {
            setVenueDetails(venueSnap.data());
          }
        }

        // 3. Check if already applied
        setCheckingApplied(true);
        const aSnap = await getDoc(appDocRef(user.uid));
        if (!cancelled) {
          setAlreadyApplied(aSnap.exists());
          setCheckingApplied(false);
        }
      } catch (e) {
        if (!cancelled) {
          setErr(e?.message || "Failed to load gig.");
          setLoading(false);
          setCheckingApplied(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [gigId, appDocRef]);

  const applyToGig = async () => {
    setApplyMsg("");
    setErr("");

    const user = auth.currentUser;
    if (!user) {
      setErr("Please log in to apply.");
      return;
    }

    if (!gig) {
      setErr("Gig not loaded.");
      return;
    }

    if (alreadyApplied) {
      setApplyMsg("You already applied to this gig.");
      return;
    }

    setApplying(true);
    try {
      const ref = appDocRef(user.uid);

      const existing = await getDoc(ref);
      if (existing.exists()) {
        setAlreadyApplied(true);
        setApplyMsg("You already applied to this gig.");
        return;
      }

      await setDoc(ref, {
        gigId,
        userId: user.uid,
        applicantEmail: user.email ?? null,
        applicantName: user.displayName ?? null,
        createdAt: serverTimestamp(),
        status: "applied",
      });

      setAlreadyApplied(true);
      setApplyMsg("Application submitted!");
    } catch (e) {
      setErr(e?.message || "Failed to apply.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div style={{ padding: 16 }}>Loading gig...</div>;

  if (!userReady)
    return (
      <div style={{ padding: 16 }}>
        <p style={{ color: "crimson" }}>{err}</p>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    );

  if (err)
    return (
      <div style={{ padding: 16 }}>
        <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>
          ← Back
        </button>
        <p style={{ color: "crimson" }}>{err}</p>
      </div>
    );

  if (!gig)
    return (
      <div style={{ padding: 16 }}>
        <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>
          ← Back
        </button>
        <p>Gig not found.</p>
      </div>
    );

  const applyDisabled = applying || checkingApplied || alreadyApplied;

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>
        ← Back
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <h1 style={{ marginTop: 0, marginBottom: 0 }}>{gig.title || "Gig Details"}</h1>
        
        {/* Email Venue Button */}
        {venueDetails?.email && (
          <a 
            href={`mailto:${venueDetails.email}?subject=GigSync Inquiry: ${gig.title || 'Gig'}`}
            style={{
              padding: "8px 12px",
              backgroundColor: "#2563eb",
              color: "white",
              textDecoration: "none",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "bold",
              display: "inline-block"
            }}
          >
            ✉️ Contact Venue
          </a>
        )}
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        
        <div style={{ marginBottom: "8px" }}>
          <b>Venue:</b> {gig.venue || "—"}
          
          {venueDetails?.address && (
            <div style={{ marginTop: "4px" }}>
              <a 
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venueDetails.address}, ${venueDetails.city}, ${venueDetails.state}`)}`}
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  fontSize: "13px",
                  color: "#2563eb",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px"
                }}
              >
                📍 Get Directions to {venueDetails.address}
              </a>
            </div>
          )}
        </div>
        
        <div><b>Pay:</b> {gig.pay ?? "—"}</div>
        <div>
          <b>Date:</b>{" "}
          {gig.date?.toDate ? gig.date.toDate().toLocaleDateString() : "—"}
        </div>
        <div><b>Time:</b> {(gig.startTime || "—")} – {(gig.endTime || "—")}</div>
        <div><b>Target Genre:</b> {gig.targetGenre || "—"}</div>

        <hr style={{ margin: "16px 0" }} />

        <button
          onClick={applyToGig}
          disabled={applyDisabled}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #111",
            cursor: applyDisabled ? "not-allowed" : "pointer",
            opacity: applyDisabled ? 0.6 : 1,
          }}
        >
          {checkingApplied
            ? "Checking..."
            : alreadyApplied
            ? "Already Applied"
            : applying
            ? "Applying..."
            : "Apply to Gig"}
        </button>

        {applyMsg && (
          <p style={{ marginTop: 10, color: applyMsg.includes("submitted") ? "green" : "#333" }}>
            {applyMsg}
          </p>
        )}
      </div>
    </div>
  );
}