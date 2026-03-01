import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../config/firebase";

export default function GigDetails() {
  const { gigId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [userReady, setUserReady] = useState(false);
  const [gig, setGig] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (cancelled) return;

      if (!user) {
        setUserReady(false);
        setLoading(false);
        setErr("Please log in to view gig details.");
        return;
      }

      setUserReady(true);
      setLoading(true);
      setErr("");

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

        if (!cancelled) {
          setGig({ id: snap.id, ...snap.data() });
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setErr(e?.message || "Failed to load gig.");
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [gigId]);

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

  return (
    <div style={{ padding: 16, maxWidth: 900, margin: "0 auto" }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>
        ← Back
      </button>

      <h1 style={{ marginTop: 0 }}>{gig.title || "Gig Details"}</h1>
      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <div><b>Venue:</b> {gig.venue || "—"}</div>
        <div><b>Pay:</b> {gig.pay ?? "—"}</div>
        <div><b>Date:</b> {gig.date?.toDate ? gig.date.toDate().toLocaleDateString() : "—"}</div>
        <div><b>Time:</b> {(gig.startTime || "—")} – {(gig.endTime || "—")}</div>
        <div><b>Target Genre:</b> {gig.targetGenre || "—"}</div>
      </div>
    </div>
  );
}