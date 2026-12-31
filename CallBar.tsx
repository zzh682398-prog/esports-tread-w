import { useEffect, useRef, useState } from "react";
import { joinCallRoom, leaveCallDoc, syncCallMute, watchGroupCall, type GroupCallDoc } from "./staffCall";

export default function CallBar({ scope, peerId, name, role, compact = false }: { scope: string; peerId: string; name: string; role: string; compact?: boolean }) {
  const [callDoc, setCallDoc] = useState<GroupCallDoc>({});
  const [inCall, setInCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const callRef = useRef<{ stream: MediaStream; session: { stop: () => void } } | null>(null);
  const docRef = useRef<GroupCallDoc>({});
  docRef.current = callDoc;
  const participants = Object.entries(callDoc.participants || {}).map(([id, participant]) => ({ id, ...participant }));

  useEffect(() => {
    const unsubscribe = watchGroupCall(setCallDoc, scope);
    return () => {
      unsubscribe();
      callRef.current?.session.stop();
      callRef.current = null;
      void leaveCallDoc(peerId, docRef.current, scope);
    };
  }, [scope, peerId]);

  const join = async () => {
    callRef.current?.session.stop();
    const joined = await joinCallRoom(peerId, name, role, callDoc, scope);
    if (!joined) return;
    callRef.current = joined;
    setInCall(true);
    setMuted(false);
  };

  const leave = async () => {
    callRef.current?.session.stop();
    callRef.current = null;
    setInCall(false);
    setMuted(false);
    await leaveCallDoc(peerId, callDoc, scope);
  };

  const toggleMute = async () => {
    const next = !muted;
    callRef.current?.stream.getAudioTracks().forEach((track) => { track.enabled = !next; });
    setMuted(next);
    await syncCallMute(peerId, callDoc, next, scope);
  };

  return (
    <div style={{ display: "grid", gap: compact ? 5 : 8, padding: compact ? "6px 8px" : 10, borderRadius: 14, background: "linear-gradient(135deg,rgba(16,36,23,0.96),rgba(6,16,11,0.96))", border: "1px solid rgba(57,255,20,0.3)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ color: "#f8fafc", fontSize: compact ? 10 : 12, fontWeight: 900 }}>TEAM VOICE</div>
          <div style={{ color: participants.length ? "#86efac" : "#94a3b8", fontSize: 9 }}>{participants.length ? `${participants.length} connected` : "Voice room ready"}</div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          {!inCall ? <button type="button" onClick={join} style={{ padding: "6px 10px", border: "none", borderRadius: 999, background: "linear-gradient(135deg,#39ff14,#16a34a)", color: "#041006", fontWeight: 900, fontSize: 10 }}>{participants.length ? "Join call" : "Start call"}</button> : <><button type="button" onClick={toggleMute} style={{ padding: "6px 9px", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 999, background: muted ? "rgba(248,113,113,0.2)" : "rgba(255,255,255,0.07)", color: muted ? "#fca5a5" : "#e2e8f0", fontWeight: 800, fontSize: 10 }}>{muted ? "Unmute" : "Mute"}</button><button type="button" onClick={leave} style={{ padding: "6px 9px", border: "1px solid rgba(248,113,113,0.35)", borderRadius: 999, background: "rgba(248,113,113,0.12)", color: "#fca5a5", fontWeight: 800, fontSize: 10 }}>Leave</button></>}
        </div>
      </div>
      {participants.length > 0 && <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>{participants.map((participant) => <span key={participant.id} style={{ padding: "3px 7px", borderRadius: 999, background: "rgba(57,255,20,0.1)", color: "#bbf7d0", fontSize: 9, fontWeight: 700 }}>{participant.name}{participant.muted ? " · muted" : ""}</span>)}</div>}
      <div style={{ color: "#94a3b8", fontSize: 9 }}>Echo cancellation and noise suppression enabled</div>
    </div>
  );
}
