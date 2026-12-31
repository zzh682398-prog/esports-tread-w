import { useEffect, useState } from "react";

export function useAutoPauseAudio() {
  useEffect(() => {
      const onPlay = (e: Event) => {
            const cur = e.target as HTMLAudioElement | null;
                  if (cur?.tagName !== "AUDIO") return;
                        document.querySelectorAll("audio").forEach((a) => {
                                if (a !== cur && !a.paused) a.pause();
                                      });
                                          };
                                              document.addEventListener("play", onPlay, true);
                                                  return () => document.removeEventListener("play", onPlay, true);
                                                    }, []);
                                                    }

                                                    export function ImageLightbox({ url, onClose }: { url: string; onClose: () => void }) {
                                                      const [zoom, setZoom] = useState(1);
                                                        if (!url) return null;
                                                          return (
                                                              <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 180, background: "rgba(0,0,0,0.9)", display: "grid", gridTemplateRows: "auto 1fr auto", padding: 12, gap: 8 }}>
                                                                    <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                                            <div style={{ display: "flex", gap: 6 }}>
                                                                                      <button type="button" onClick={() => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} style={btnStyle}>-</button>
                                                                                                <span style={{ color: "#e2e8f0", fontSize: 12, alignSelf: "center" }}>{Math.round(zoom * 100)}%</span>
                                                                                                          <button type="button" onClick={() => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))} style={btnStyle}>+</button>
                                                                                                                  </div>
                                                                                                                          <div style={{ display: "flex", gap: 6 }}>
                                                                                                                                    <a href={url} download="match-photo.jpg" style={{ ...btnStyle, textDecoration: "none", color: "#39ff14" }}>Save</a>
                                                                                                                                              <button type="button" onClick={onClose} style={btnStyle}>✕</button>
                                                                                                                                                      </div>
                                                                                                                                                            </div>
                                                                                                                                                                  <div onClick={(e) => e.stopPropagation()} style={{ overflow: "auto", display: "grid", placeItems: "center" }}>
                                                                                                                                                                          <img src={url} alt="" style={{ transform: `scale(${zoom})`, transformOrigin: "center", maxWidth: "100%", maxHeight: "76vh", borderRadius: 12, transition: "transform 140ms ease" }} />
                                                                                                                                                                                </div>
                                                                                                                                                                                      <small style={{ textAlign: "center", color: "#94a3b8" }}>Tap outside to close</small>
                                                                                                                                                                                          </div>
                                                                                                                                                                                            );
                                                                                                                                                                                            }

                                                                                                                                                                                            export function ChatUtilityBar({ search, setSearch, muted, onToggleMute }: { search: string; setSearch: (v: string) => void; muted: boolean; onToggleMute: () => void }) {
                                                                                                                                                                                              return (
                                                                                                                                                                                                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                                                                                                                                                                                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, pass, text..." style={{ flex: 1, minWidth: 0, padding: "5px 9px", borderRadius: 9, border: "1px solid rgba(255,255,255,0.14)", background: "#070d0a", color: "#f8fafc", fontSize: 11 }} />
                                                                                                                                                                                                              <button type="button" onClick={onToggleMute} style={{ padding: "5px 9px", borderRadius: 9, border: `1px solid ${muted ? "rgba(248,113,113,0.45)" : "rgba(57,255,20,0.35)"}`, background: muted ? "rgba(239,68,68,0.16)" : "rgba(57,255,20,0.1)", color: muted ? "#fca5a5" : "#86efac", fontSize: 10, fontWeight: 800 }}>
                                                                                                                                                                                                                      {muted ? "Muted" : "Alert On"}
                                                                                                                                                                                                                            </button>
                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                  );
                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                  const btnStyle = { padding: "5px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(18,28,22,0.95)", color: "#f8fafc", fontSize: 11, fontWeight: 800, cursor: "pointer" as const };