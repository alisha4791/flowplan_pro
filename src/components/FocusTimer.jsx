import { useState, useEffect, useRef } from "react";

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function FocusTimer({ onClose }) {
  const [secs, setSecs] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState("focus");
  const [cycles, setCycles] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (running) ref.current = setInterval(() => setSecs(s => s > 0 ? s - 1 : 0), 1000);
    else clearInterval(ref.current);
    return () => clearInterval(ref.current);
  }, [running]);

  const switchMode = (m) => {
    setMode(m); setSecs(m === "focus" ? 25 * 60 : 5 * 60); setRunning(false);
    if (m === "break") setCycles(c => c + 1);
  };

  const R = 100, CIRC = 2 * Math.PI * R;
  const pct = mode === "focus"
    ? ((25 * 60 - secs) / (25 * 60)) * 100
    : ((5 * 60 - secs) / (5 * 60)) * 100;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.88)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, fontFamily: "'Nunito',sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg,#0f0f1a,#141420)", border: "1px solid #2a2a40", borderRadius: 28, padding: 44, textAlign: "center", width: 420, boxShadow: "0 40px 100px rgba(0,0,0,.9)" }}>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 36 }}>
          {[{ id: "focus", label: "🎯 Focus" }, { id: "break", label: "☕ Break" }].map(m => (
            <button key={m.id} onClick={() => switchMode(m.id)}
              style={{ padding: "10px 28px", borderRadius: 16, border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 800, fontSize: 14, background: mode === m.id ? (m.id === "focus" ? "linear-gradient(135deg,#6366f1,#a855f7)" : "linear-gradient(135deg,#06b6d4,#0891b2)") : "#1a1a2e", color: "#fff", transition: "all .2s" }}>
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", width: 240, height: 240, margin: "0 auto 36px" }}>
          <svg width={240} height={240} style={{ transform: "rotate(-90deg)" }}>
            <circle cx={120} cy={120} r={R} fill="none" stroke="#1a1a2e" strokeWidth={14} />
            <circle cx={120} cy={120} r={R} fill="none"
              stroke={mode === "focus" ? "#6366f1" : "#06b6d4"} strokeWidth={14}
              strokeLinecap="round" strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset .5s, stroke .3s", filter: `drop-shadow(0 0 10px ${mode === "focus" ? "#6366f1" : "#06b6d4"})` }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#fff", fontFamily: "monospace" }}>{formatTime(secs)}</div>
            <div style={{ fontSize: 12, color: "#444", marginTop: 6 }}>{mode === "focus" ? "Focus Time" : "Break Time"}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 20 }}>
          <button onClick={() => setRunning(!running)}
            style={{ padding: "14px 40px", borderRadius: 16, border: "none", background: running ? "linear-gradient(135deg,#f59e0b,#f97316)" : "linear-gradient(135deg,#6366f1,#a855f7)", color: "#fff", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit" }}>
            {running ? "⏸ Pause" : "▶ Start"}
          </button>
          <button onClick={() => switchMode(mode)}
            style={{ width: 52, height: 52, borderRadius: 16, border: "none", background: "#1a1a2e", color: "#aaa", fontSize: 22, cursor: "pointer" }}>↺</button>
        </div>

        <div style={{ color: "#444", fontSize: 13, marginBottom: 20 }}>
          🍅 Pomodoro Cycles: <strong style={{ color: "#f97316" }}>{cycles}</strong>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#333", cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>Close</button>
      </div>
    </div>
  );
}
