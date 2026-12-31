import type { ReactNode } from "react";
import type { ChatChannel, OverlayActive } from "./chatOverlayTypes";

type Props = {
  active: OverlayActive | null;
  unread: number;
  avatar: string;
  onClose: () => void;
  onSelectChannel: (ch: ChatChannel) => void;
  renderBody: (ch: ChatChannel, id: string) => ReactNode;
  renderCall?: (ch: ChatChannel, id: string) => ReactNode;
};

const CH_TABS: { key: ChatChannel; label: string }[] = [
  { key: "tourney", label: "Match" },
  { key: "team", label: "Team" },
  { key: "support", label: "Support" },
  { key: "mod", label: "Mod" },
];

export default function ChatOverlayHost({ active, unread, avatar, onClose, onSelectChannel, renderBody, renderCall }: Props) {
  if (!active) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1500, display: "grid", gridTemplateRows: "auto auto auto 1fr", background: "radial-gradient(circle at top right,rgba(30,83,46,0.35),transparent 42%),#050a07", color: "#f8fafc" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "14px 16px 10px", borderBottom: "1px solid rgba(57,255,20,0.18)", background: "rgba(5,10,7,0.94)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <button type="button" onClick={onClose} aria-label="Back" style={{ width: 34, height: 34, borderRadius: 999, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.06)", color: "#f8fafc", fontSize: 20, cursor: "pointer" }}>‹</button>
          <div style={{ width: 36, height: 36, borderRadius: 999, overflow: "hidden", display: "grid", placeItems: "center", background: "rgba(57,255,20,0.14)", border: "1px solid rgba(57,255,20,0.5)", color: "#39ff14", fontSize: 12, fontWeight: 900 }}>{avatar?.startsWith("http") ? <img src={avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (avatar || "C").slice(0, 1).toUpperCase()}</div>
          <div style={{ minWidth: 0 }}><div style={{ fontSize: 15, fontWeight: 900, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{active.title}</div>{active.roomInfo && <div style={{ fontSize: 10, color: "#86efac" }}>{active.roomInfo}</div>}</div>
        </div>
        {unread > 0 && <div style={{ padding: "4px 9px", borderRadius: 999, background: "#39ff14", color: "#040906", fontSize: 10, fontWeight: 900 }}>{unread} new</div>}
      </div>
      <div style={{ display: "flex", gap: 6, padding: "10px 12px 6px", overflowX: "auto" }}>{CH_TABS.map((tab) => <button key={tab.key} type="button" onClick={() => onSelectChannel(tab.key)} style={{ flex: 1, minWidth: 74, padding: "8px 8px", borderRadius: 10, border: active.channel === tab.key ? "1px solid #39ff14" : "1px solid rgba(255,255,255,0.12)", background: active.channel === tab.key ? "rgba(57,255,20,0.16)" : "rgba(255,255,255,0.03)", color: active.channel === tab.key ? "#39ff14" : "#cbd5e1", fontWeight: 900, fontSize: 11, cursor: "pointer" }}>{tab.label}</button>)}</div>
      {renderCall && <div style={{ padding: "0 12px 8px" }}>{renderCall(active.channel, active.id)}</div>}
      <div style={{ minHeight: 0, overflow: "hidden", padding: "0 12px 18px" }}>{renderBody(active.channel, active.id)}</div>
    </div>
  );
}
