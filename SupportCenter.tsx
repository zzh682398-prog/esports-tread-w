import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";
import type { UserAcc } from "./HomeView";
import CallBar from "./CallBar";
import RealtimeChatBox from "./RealtimeChatBox";

type SupportMessage = { from: "ai" | "user"; text: string };

const answerFor = (question: string) => {
  const q = question.toLowerCase();
  if (q.includes("login") || q.includes("sign") || q.includes("ঢুক")) return "Login সমস্যা হলে Email/Password ঠিক আছে কি না দেখুন। একই email দিয়ে আবার চেষ্টা করুন; সমস্যা থাকলে Admin Help নিন।";
  if (q.includes("tourney") || q.includes("match") || q.includes("টুর্ন")) return "Tournament খুলে Join করুন। Room ID ও Pass শুধু match room-এর সদস্যদের জন্য দেখানো হয়।";
  if (q.includes("team") || q.includes("টিম")) return "Profile থেকে My Team খুলে Team Lounge-এ message, photo, voice এবং team call ব্যবহার করতে পারবেন।";
  if (q.includes("wallet") || q.includes("money") || q.includes("টাকা")) return "Wallet বা trading সমস্যায় transaction-এর সময় এবং screenshot লিখে Admin Help পাঠান।";
  if (q.includes("call") || q.includes("voice") || q.includes("mic")) return "Call-এর জন্য microphone permission Allow করুন। Noise suppression চালু থাকে; permission না এলে browser settings থেকে microphone চালু করুন।";
  return "আমি login, tournament, team, wallet এবং call সংক্রান্ত সাধারণ সাহায্য দিতে পারি। আপনার সমস্যাটি একটু বিস্তারিত লিখুন, অথবা Admin Help নিন।";
};

export default function SupportCenter({ user, onClose }: { user: UserAcc; onClose: () => void }) {
  const [messages, setMessages] = useState<SupportMessage[]>([{ from: "ai", text: "স্বাগতম। আমি TREAD AI Support। Website, tournament, team, wallet বা call নিয়ে যা জানতে চান লিখুন।" }]);
  const [text, setText] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const ask = () => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }, { from: "ai", text: answerFor(clean) }]);
    setText("");
  };

  const requestAdmin = async () => {
    if (busy || ticketId) return;
    setBusy(true);
    try {
      const ref = await addDoc(collection(db, "supportTickets"), { userKey: user.email.toLowerCase(), userName: user.name, userEmail: user.email, status: "open", assignedTo: "", subject: "Support request", messages, at: Date.now() });
      setTicketId(ref.id);
      setNotice("Admin notification sent. One available admin can accept this request.");
    } catch {
      setNotice("Support request পাঠানো যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1500, display: "grid", gridTemplateRows: "auto auto 1fr auto", background: "radial-gradient(circle at top right,rgba(30,83,46,0.4),transparent 42%),#050a07", color: "#f8fafc", padding: "14px 12px 18px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingBottom: 12 }}><div><div style={{ color: "#39ff14", fontSize: 18, fontWeight: 900 }}>PREMIUM SUPPORT</div><div style={{ color: "#86efac", fontSize: 10 }}>TREAD AI and live admin desk</div></div><button type="button" onClick={onClose} style={{ width: 36, height: 36, borderRadius: 999, border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.06)", color: "#f8fafc", fontSize: 20 }}>‹</button></div>
      {!ticketId && <div style={{ padding: 10, borderRadius: 14, background: "linear-gradient(135deg,rgba(57,255,20,0.13),rgba(56,189,248,0.08))", border: "1px solid rgba(57,255,20,0.28)" }}><b style={{ color: "#f8fafc", fontSize: 12 }}>Ask TREAD AI first</b><div style={{ color: "#94a3b8", fontSize: 10, marginTop: 3 }}>General website help is instant. Sensitive or unresolved issues go to admins.</div></div>}
      {ticketId ? <div style={{ minHeight: 0, display: "grid", gridTemplateRows: "auto 1fr", gap: 8 }}><CallBar scope={`support-${ticketId}`} peerId={user.email.toLowerCase()} name={user.name} role="user" /><div style={{ minHeight: 0, overflow: "hidden" }}><RealtimeChatBox basePath={`chats/support/${ticketId}`} meKey={user.email.toLowerCase()} meName={user.name} avatar={user.name.slice(0, 1).toUpperCase()} role="user" canSend isStaff={false} fullPage /></div></div> : <div style={{ minHeight: 0, overflowY: "auto", display: "grid", alignContent: "start", gap: 8, padding: "12px 0" }}>{messages.map((message, index) => <div key={`${message.from}-${index}`} style={{ justifySelf: message.from === "user" ? "end" : "start", maxWidth: "86%", padding: "10px 12px", borderRadius: message.from === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: message.from === "user" ? "linear-gradient(135deg,rgba(57,255,20,0.22),rgba(22,163,74,0.13))" : "rgba(255,255,255,0.07)", border: `1px solid ${message.from === "user" ? "rgba(57,255,20,0.35)" : "rgba(255,255,255,0.12)"}` }}><div style={{ color: message.from === "user" ? "#86efac" : "#7dd3fc", fontSize: 9, fontWeight: 900, marginBottom: 4 }}>{message.from === "user" ? "YOU" : "TREAD AI"}</div><div style={{ fontSize: 12, lineHeight: 1.5 }}>{message.text}</div></div>)}</div>}
      {!ticketId && <div style={{ display: "grid", gap: 7 }}><div style={{ display: "flex", gap: 6 }}><input value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => event.key === "Enter" && ask()} placeholder="Ask anything about the website..." style={{ flex: 1, minWidth: 0, padding: "10px 12px", borderRadius: 999, border: "1px solid rgba(57,255,20,0.4)", background: "#07100b", color: "#fff" }} /><button type="button" onClick={ask} style={{ padding: "9px 14px", borderRadius: 999, border: "none", background: "linear-gradient(135deg,#39ff14,#16a34a)", color: "#041006", fontWeight: 900 }}>Ask</button></div><button type="button" onClick={requestAdmin} disabled={busy} style={{ padding: 10, borderRadius: 999, border: "1px solid rgba(56,189,248,0.4)", background: "rgba(56,189,248,0.1)", color: "#7dd3fc", fontWeight: 900 }}>{busy ? "Sending..." : "Request live admin help"}</button></div>}
      {notice && <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, padding: 9, borderRadius: 10, background: "rgba(22,101,52,0.96)", color: "#dcfce7", fontSize: 11, fontWeight: 700 }}>{notice}</div>}
    </div>
  );
}
