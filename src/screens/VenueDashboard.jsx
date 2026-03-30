import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

import GigFeed from "../components/GigFeed";
import { auth, db } from "../config/firebase";
import Venue71Dashboard from "./Venue71Dashboard";

export default function VenueDashboard() {
  const [loading, setLoading] = useState(true);
  const [isVenue71, setIsVenue71] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (!user) {
          if (!cancelled) {
            setIsVenue71(false);
            setLoading(false);
          }
          return;
        }

        const userSnap = await getDoc(doc(db, "users", user.uid));
        const venueId = userSnap.exists() ? userSnap.data()?.venueId : null;

        if (!cancelled) {
          setIsVenue71(Number(venueId) === 71);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setIsVenue71(false);
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading...</div>;

  return isVenue71 ? <Venue71Dashboard /> : <GigFeed mode="venue" />;
}
