import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, runTransaction } from "firebase/firestore";
import { db } from "./firebase";
import type { UserAcc } from "./HomeView";
import CallBar from "./CallBar";
import RealtimeChatBox from "./RealtimeChatBox";

type Ticket = { id: string; userName?: string; userEmail?: string; subject?: string; status?: string; assignedName?: string; at?: number };

export default function SupportInbox({ user }: { user: UserAcc }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => onSnapshot(collection(db, "supportTickets"), (snap) => setTickets(snap.docs.map((item) => ({ id: item.id, ...(item.data() as Omit<Ticket, "id">) })).sort((a, b) => (b.at || 0) - (a.at || 0))), () => setNotice("Support inbox unavailable")), []);

  const accept = async (ticket: Ticket) => {
    try {
      const accepted = await runTransaction(db, async (transaction) => {
        const ref = doc(db, "supportTickets", ticket.id);
        const snap = await transaction.get(ref);
        const data = snap.data() as Ticket | undefined;
        if (!data || data.status !== "open" || data.assignedName) return false;
        transaction.update(ref, { status: "claimed", assignedTo: user.email, assignedName: user.name, acceptedAt: Date.now() });
        return true;
      });
      setNotice(accepted ? "Support request accepted" : "Another admin already accepted this request");
    } catch {
      setNotice("Support request update করা যায়নি");
    }
  };

  return <div className="guide-card" style={{ display: "grid", gap: 8 }}><div><b style={{ color: "#39ff14" }}>SUPPORT DESK</b><div style={{ color: "#94a3b8", fontSize: 10 }}>One-admin claim system</div></div>{notice && <div style={{ color: "#86efac", fontSize: 10 }}>{notice}</div>}{tickets.length === 0 ? <div style={{ color: "#94a3b8", fontSize: 11 }}>No support requests</div> : tickets.slice(0, 12).map((ticket) => <div key={ticket.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: 8, borderRadius: 10, background: "rgba(255,255,255,0.05)" }}><div style={{ minWidth: 0, flex: 1 }}><b style={{ fontSize: 11 }}>{ticket.userName || "Player"}</b><div style={{ color: "#94a3b8", fontSize: 9 }}>{ticket.subject || "Support request"} · {ticket.status || "open"}</div></div>{ticket.status === "open" ? <button type="button" className="button-submit" onClick={() => accept(ticket)} style={{ padding: "6px 9px", fontSize: 10 }}>Accept</button> : <button type="button" className="logout-btn" onClick={() => setSelected(ticket)} style={{ padding: "6px 9px", fontSize: 10 }}>Open</button>}</div>)}{selected && <div style={{ position: "fixed", inset: 0, zIndex: 1600, display: "grid", gridTemplateRows: "auto auto 1fr", padding: 12, background: "#050a07" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 10 }}><div><b style={{ color: "#39ff14" }}>{selected.userName || "Player"}</b><div style={{ color: "#94a3b8", fontSize: 10 }}>{selected.userEmail}</div></div><button type="button" onClick={() => setSelected(null)} style={{ width: 34, height: 34, borderRadius: 999, border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.06)", color: "#fff", fontSize: 20 }}>‹</button></div><CallBar scope={`support-${selected.id}`} peerId={user.email.toLowerCase()} name={user.name} role="moderator" /><div style={{ minHeight: 0, overflow: "hidden", paddingTop: 8 }}><RealtimeChatBox basePath={`chats/support/${selected.id}`} meKey={user.email.toLowerCase()} meName={user.name} avatar={user.name.slice(0, 1).toUpperCase()} role="moderator" canSend isStaff fullPage /></div></div>}</div>;
}
