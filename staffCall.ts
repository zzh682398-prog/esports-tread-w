import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export type CallPart = { name: string; role: string; muted?: boolean; at: number };
export type GroupCallDoc = { active?: boolean; hostName?: string; participants?: Record<string, CallPart> };

const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
const callRef = (scope = "staffRoom") => doc(db, "callRooms", scope);
const sigCol = (scope = "staffRoom") => collection(db, "callRooms", scope, "signals");

export const watchGroupCall = (cb: (d: GroupCallDoc) => void, scope = "staffRoom") =>
  onSnapshot(callRef(scope), (s) => cb(s.exists() ? (s.data() as GroupCallDoc) : {}));

export const syncCallMute = async (peerId: string, cur: GroupCallDoc, muted: boolean, scope = "staffRoom") => {
  if (!cur.participants?.[peerId]) return;
  await setDoc(callRef(scope), { participants: { ...cur.participants, [peerId]: { ...cur.participants[peerId], muted } } }, { merge: true });
};

export const leaveCallDoc = async (peerId: string, cur: GroupCallDoc, scope = "staffRoom") => {
  const next = { ...(cur.participants || {}) };
  delete next[peerId];
  await setDoc(callRef(scope), { active: Object.keys(next).length > 0, participants: next, at: Date.now() }, { merge: true });
};

export function createCallSession(myId: string, stream: MediaStream, scope = "staffRoom") {
  const peers = new Map<string, RTCPeerConnection>();
  const audios = new Map<string, HTMLAudioElement>();
  const makePc = (otherId: string) => {
    const pc = new RTCPeerConnection(ICE);
    stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
    pc.ontrack = (ev) => {
      let el = audios.get(otherId);
      if (!el) {
        el = document.createElement("audio");
        el.autoplay = true;
        el.playsInline = true;
        el.volume = 1;
        audios.set(otherId, el);
      }
      el.srcObject = ev.streams[0];
      el.play().catch(() => {});
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate) addDoc(sigCol(scope), { from: myId, to: otherId, candidate: ev.candidate.toJSON(), at: Date.now() });
    };
    peers.set(otherId, pc);
    return pc;
  };
  const connectExisting = async (parts: Record<string, CallPart>) => {
    for (const id of Object.keys(parts)) {
      if (id === myId) continue;
      const pc = makePc(id);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await addDoc(sigCol(scope), { from: myId, to: id, sdp: pc.localDescription?.toJSON(), at: Date.now() });
    }
  };
  const unsub = onSnapshot(sigCol(scope), async (snap) => {
    for (const ch of snap.docChanges()) {
      if (ch.type !== "added") continue;
      const signal = ch.doc.data() as any;
      if (signal.to !== myId || !signal.from || signal.from === myId) continue;
      const pc = peers.get(signal.from) || makePc(signal.from);
      if (signal.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        if (signal.sdp.type === "offer") {
          await pc.setLocalDescription(await pc.createAnswer());
          await addDoc(sigCol(scope), { from: myId, to: signal.from, sdp: pc.localDescription?.toJSON(), at: Date.now() });
        }
      } else if (signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
      }
      await deleteDoc(ch.doc.ref).catch(() => {});
    }
  });
  return {
    connectExisting,
    stop: () => {
      unsub();
      peers.forEach((p) => p.close());
      peers.clear();
      audios.forEach((a) => { a.pause(); a.srcObject = null; a.remove(); });
      audios.clear();
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}

export const joinCallRoom = async (peerId: string, name: string, role: string, cur: GroupCallDoc, scope = "staffRoom") => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).catch(() => null);
  if (!stream) return null;
  const nextParts = { ...(cur.participants || {}), [peerId]: { name, role, muted: false, at: Date.now() } };
  await setDoc(callRef(scope), { active: true, hostName: cur.hostName || name, participants: nextParts, at: Date.now() }, { merge: true });
  const session = createCallSession(peerId, stream, scope);
  await session.connectExisting(cur.participants || {});
  return { stream, session };
};
