import { useEffect, useMemo, useState } from "react";
import { db, auth } from "../config/firebase";
import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  limit,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function Messaging() {
  const [user, setUser] = useState(null);

  // threads list
  const [threads, setThreads] = useState([]);
  const [threadsLoading, setThreadsLoading] = useState(true);

  // selected thread + messages
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  // compose
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  // start chat
  const [recipientUid, setRecipientUid] = useState("");
  const [startErr, setStartErr] = useState("");

  // ---------- helpers ----------
  const threadIdFor = (uidA, uidB) => {
    const a = String(uidA || "");
    const b = String(uidB || "");
    return [a, b].sort().join("_");
  };

  const otherParticipant = (thread) => {
    if (!user || !thread?.participants) return null;
    return thread.participants.find((p) => p !== user.uid) || null;
  };

  // ---------- auth ----------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setActiveThreadId(null);
      setThreads([]);
      setMessages([]);
      setThreadsLoading(!!u);
    });
    return () => unsub();
  }, []);

  // ---------- subscribe to threads ----------
  useEffect(() => {
    if (!user) return;

    setThreadsLoading(true);
    const threadsRef = collection(db, "threads");

    // NOTE: array-contains works on arrays (participants)
    const q = query(
      threadsRef,
      where("participants", "array-contains", user.uid),
      orderBy("updatedAt", "desc")
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setThreads(list);
        setThreadsLoading(false);

        // auto-select first thread
        if (!activeThreadId && list.length > 0) setActiveThreadId(list[0].id);
        if (list.length === 0) setActiveThreadId(null);
      },
      (e) => {
        console.error(e);
        setThreadsLoading(false);
      }
    );

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ---------- subscribe to messages in active thread ----------
  useEffect(() => {
    if (!user || !activeThreadId) {
      setMessages([]);
      return;
    }

    setMessagesLoading(true);
    const msgsRef = collection(db, "threads", activeThreadId, "messages");
    const q = query(msgsRef, orderBy("createdAt", "asc"), limit(300));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setMessages(list);
        setMessagesLoading(false);
      },
      (e) => {
        console.error(e);
        setMessagesLoading(false);
      }
    );

    return () => unsub();
  }, [user, activeThreadId]);

  // ---------- create/get thread ----------
  const createOrOpenThread = async (targetUidRaw) => {
    setStartErr("");
    if (!user) {
      setStartErr("Please log in.");
      return;
    }

    const targetUid = targetUidRaw.trim();
    if (!targetUid) {
      setStartErr("Enter a recipient user id (uid).");
      return;
    }
    if (targetUid === user.uid) {
      setStartErr("You can’t message yourself.");
      return;
    }

    const threadId = threadIdFor(user.uid, targetUid);
    const threadRef = doc(db, "threads", threadId);

    // If thread exists, just open it. If not, create it.
    const existing = await getDoc(threadRef);
    if (!existing.exists()) {
      await setDoc(threadRef, {
        participants: [user.uid, targetUid].sort(),
        participantKey: threadId, // same as thread id
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessageText: "",
        lastMessageAt: null,
      });
    }

    setActiveThreadId(threadId);
    setRecipientUid("");
  };

  // ---------- send message ----------
  const sendMessage = async () => {
    if (!user) return;
    if (!activeThreadId) return;

    const trimmed = text.trim();
    if (!trimmed) return;

    setSending(true);
    try {
      const msgRef = collection(db, "threads", activeThreadId, "messages");
      await addDoc(msgRef, {
        senderId: user.uid,
        text: trimmed,
        createdAt: serverTimestamp(),
      });

      // update thread preview
      const threadRef = doc(db, "threads", activeThreadId);
      await updateDoc(threadRef, {
        lastMessageText: trimmed,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setText("");
    } catch (e) {
      console.error(e);
      alert(e?.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  // ---------- UI ----------
  if (!user) {
    return (
      <div style={{ padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Messaging</h2>
        <p style={{ color: "crimson" }}>Please log in to use messaging.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Messaging</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "320px 1fr",
          gap: 12,
          alignItems: "stretch",
          minHeight: 520,
        }}
      >
        {/* LEFT: Threads */}
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: 12,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Start a chat</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={recipientUid}
                onChange={(e) => setRecipientUid(e.target.value)}
                placeholder="Recipient uid (for now)"
                style={{
                  flex: 1,
                  padding: 10,
                  borderRadius: 10,
                  border: "1px solid #ccc",
                }}
              />
              <button
                onClick={() => createOrOpenThread(recipientUid)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid #111",
                  cursor: "pointer",
                }}
              >
                Start
              </button>
            </div>
            {startErr && (
              <div style={{ color: "crimson", marginTop: 6 }}>{startErr}</div>
            )}
            <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
              Tip: this version starts chats by uid. Later we can look up users by
              email/username.
            </div>
          </div>

          <div style={{ borderTop: "1px solid #eee", paddingTop: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Threads</div>

            {threadsLoading ? (
              <div>Loading threads…</div>
            ) : threads.length === 0 ? (
              <div style={{ color: "#666" }}>No conversations yet.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {threads.map((t) => {
                  const other = otherParticipant(t);
                  const selected = t.id === activeThreadId;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveThreadId(t.id)}
                      style={{
                        textAlign: "left",
                        padding: 10,
                        borderRadius: 12,
                        border: "1px solid #ddd",
                        background: selected ? "#f3f3f3" : "white",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>
                        {other ? `User: ${other}` : "Conversation"}
                      </div>
                      <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
                        {t.lastMessageText ? t.lastMessageText : "No messages yet"}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Messages */}
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: 12,
            padding: 12,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {!activeThreadId ? (
            <div style={{ color: "#666" }}>
              Select a thread or start a new chat.
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontWeight: 800 }}>
                  Chat with: {otherParticipant(activeThread) || "—"}
                </div>
                <div style={{ fontSize: 12, color: "#666" }}>
                  Thread: {activeThreadId}
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  overflow: "auto",
                  border: "1px solid #eee",
                  borderRadius: 12,
                  padding: 10,
                  background: "#fafafa",
                }}
              >
                {messagesLoading ? (
                  <div>Loading messages…</div>
                ) : messages.length === 0 ? (
                  <div style={{ color: "#666" }}>No messages yet. Say hi 👋</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {messages.map((m) => {
                      const mine = m.senderId === user.uid;
                      return (
                        <div
                          key={m.id}
                          style={{
                            alignSelf: mine ? "flex-end" : "flex-start",
                            maxWidth: "75%",
                            padding: "10px 12px",
                            borderRadius: 14,
                            border: "1px solid #e1e1e1",
                            background: mine ? "white" : "#fff",
                          }}
                        >
                          <div style={{ fontSize: 12, color: "#666" }}>
                            {mine ? "You" : m.senderId}
                          </div>
                          <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message…"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 12,
                    border: "1px solid #ccc",
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={sending || !text.trim()}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #111",
                    cursor: sending ? "not-allowed" : "pointer",
                    opacity: sending ? 0.6 : 1,
                  }}
                >
                  {sending ? "Sending…" : "Send"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}