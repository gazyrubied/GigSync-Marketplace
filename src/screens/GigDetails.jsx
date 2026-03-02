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
  const [err, setErr] = useState("");

  // ✅ NEW: application state
  const [checkingApplied, setCheckingApplied] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");

  const [uid, setUid] = useState(null);

  // Helper: application doc ref (one-per-user-per-gig)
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
        // Load gig
        const snap = await getDoc(doc(db, "gigs", gigId));
        if (!snap.exists()) {
          if (!cancelled) {
            setGig(null);
            setErr("Gig not found (it may have been deleted).");
            setLoading(false);
          }
          return;
        }

        if (!cancelled) {
          setGig({ id: snap.id, ...snap.data() });
          setLoading(false);
        }

        // ✅ Check if already applied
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

    // UI guard
    if (alreadyApplied) {
      setApplyMsg("You already applied to this gig.");
      return;
    }

    setApplying(true);
    try {
      const ref = appDocRef(user.uid);

      // ✅ Hard guard: check again right before write
      const existing = await getDoc(ref);
      if (existing.exists()) {
        setAlreadyApplied(true);
        setApplyMsg("You already applied to this gig.");
        return;
      }

      // ✅ Create application doc (one per user)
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

      <h1 style={{ marginTop: 0 }}>{gig.title || "Gig Details"}</h1>

      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <div><b>Venue:</b> {gig.venue || "—"}</div>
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