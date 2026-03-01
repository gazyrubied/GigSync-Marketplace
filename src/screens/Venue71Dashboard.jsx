import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase"; // adjust if your path differs

export default function Venue71Dashboard() {
  const VENUE_ID = 71;

  const [capacity, setCapacity] = useState(null);
  const [venueName, setVenueName] = useState("Venue #71");
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setErr("");

      try {
        // 1) Venue capacity
        const venueSnap = await getDoc(doc(db, "venues", String(VENUE_ID)));
        if (venueSnap.exists()) {
          const v = venueSnap.data();
          if (!cancelled) {
            setCapacity(v.capacity ?? null);
            setVenueName(v.name ?? "Venue #71");
          }
        } else {
          if (!cancelled) {
            setCapacity(null);
            setVenueName("Venue #71");
          }
        }

        // 2) Applications for this venue
        const appsRef = collection(db, "applications");
        const q = query(
          appsRef,
          where("venueId", "==", VENUE_ID),
          orderBy("createdAt", "desc"),
          limit(50)
        );

        const snap = await getDocs(q);
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

        if (!cancelled) setApps(rows);
      } catch (e) {
        if (!cancelled) setErr(e?.message || "Failed to load Venue #71 dashboard.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading Venue #71...</div>;
  if (err) return <div style={{ padding: 16, color: "crimson" }}>{err}</div>;

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ marginTop: 0 }}>{venueName} Dashboard</h1>

      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16, marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Capacity</h2>
        <div style={{ fontSize: 18 }}>
          <b>{capacity ?? "—"}</b>
        </div>
        {capacity === null && (
          <div style={{ marginTop: 8, opacity: 0.8 }}>
            No capacity found. Add <code>venues/71</code> with a <code>capacity</code> field.
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Artist Applications</h2>

        {apps.length === 0 ? (
          <div>No applications yet.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #eee" }}>
                  <th style={{ padding: "10px 8px" }}>Artist</th>
                  <th style={{ padding: "10px 8px" }}>Email</th>
                  <th style={{ padding: "10px 8px" }}>Genre</th>
                  <th style={{ padding: "10px 8px" }}>Status</th>
                  <th style={{ padding: "10px 8px" }}>Applied</th>
                </tr>
              </thead>
              <tbody>
                {apps.map((a) => (
                  <tr key={a.id} style={{ borderBottom: "1px solid #f2f2f2" }}>
                    <td style={{ padding: "10px 8px" }}>{a.artistName || a.artistUid || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.artistEmail || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.artistGenre || "—"}</td>
                    <td style={{ padding: "10px 8px" }}>{a.status || "applied"}</td>
                    <td style={{ padding: "10px 8px" }}>
                      {a.createdAt?.toDate ? a.createdAt.toDate().toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ marginTop: 12, opacity: 0.8 }}>
        If you get a Firestore index error, click the “Create Index” link in the console error message.
      </div>
    </div>
  );
}