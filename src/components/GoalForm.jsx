import { useState } from "react";
import { uid, todayStr, addDays, CATEGORIES, GOAL_TYPES, LS } from "../utils";

export default function GoalForm({ initial, onSave, onClose }) {
  const defaultEnd = (type) => addDays(todayStr(), GOAL_TYPES.find(g => g.id === type)?.horizon || 30);

  const [f, setF] = useState({
    title: "", description: "", type: "monthly", category: "Work",
    targetCount: 5, startDate: todayStr(), endDate: defaultEnd("monthly"),
    ...initial,
  });
  const s = (k, v) => setF(p => ({ ...p, [k]: v }));
  const gt = GOAL_TYPES.find(g => g.id === f.type);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.88)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 900, padding: 20, fontFamily: "'Nunito',sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg,#0f0f1a,#141420)", border: "1px solid #2a2a40", borderRadius: 24, padding: 32, width: 500, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 40px 100px rgba(0,0,0,.9)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 26 }}>
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: `linear-gradient(135deg,${gt?.color || "#6366f1"},#a855f7)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
            {gt?.icon || "🎯"}
          </div>
          <h2 style={{ color: "#fff", fontWeight: 900, fontSize: 19, margin: 0, fontFamily: "'Syne',sans-serif" }}>
            {initial?.id ? "Edit Goal" : "New Goal"}
          </h2>
        </div>

        {/* Goal type selector */}
        <div style={{ marginBottom: 18 }}>
          <label style={LS.label}>Goal Type</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 7 }}>
            {GOAL_TYPES.map(g => (
              <button key={g.id} onClick={() => { s("type", g.id); s("endDate", defaultEnd(g.id)); }}
                style={{ padding: "10px 4px", borderRadius: 12, border: `1px solid ${f.type === g.id ? "transparent" : "#1e1e30"}`, background: f.type === g.id ? `${g.color}22` : "#0a0a14", cursor: "pointer", fontFamily: "inherit", transition: "all .2s", transform: f.type === g.id ? "scale(1.06)" : "scale(1)" }}>
                <div style={{ fontSize: 18, marginBottom: 3 }}>{g.icon}</div>
                <div style={{ fontSize: 9, fontWeight: 800, color: f.type === g.id ? g.color : "#333", lineHeight: 1.2 }}>{g.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={LS.label}>Goal Title *</label>
            <input value={f.title} onChange={e => s("title", e.target.value)} autoFocus placeholder={`e.g., ${gt?.desc}...`}
              style={{ ...LS.input, border: `1px solid ${f.title ? "#6366f155" : "#1e1e30"}` }} />
          </div>

          <div>
            <label style={LS.label}>Description</label>
            <textarea value={f.description} onChange={e => s("description", e.target.value)} rows={2} placeholder="What does success look like?"
              style={{ ...LS.input, resize: "vertical" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={LS.label}>Start Date</label>
              <input type="date" value={f.startDate} onChange={e => s("startDate", e.target.value)} style={LS.input} />
            </div>
            <div>
              <label style={LS.label}>Target End Date</label>
              <input type="date" value={f.endDate} onChange={e => s("endDate", e.target.value)} style={LS.input} />
            </div>
          </div>

          <div>
            <label style={LS.label}>Target Task Count</label>
            <input type="number" value={f.targetCount} onChange={e => s("targetCount", +e.target.value)} min={1} max={200} style={LS.input} />
          </div>

          <div>
            <label style={LS.label}>Category</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 6 }}>
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={() => s("category", c.id)}
                  style={{ padding: "10px 4px", borderRadius: 12, border: `1px solid ${f.category === c.id ? "transparent" : "#1e1e30"}`, background: f.category === c.id ? c.gradient : "#0a0a14", cursor: "pointer", fontFamily: "inherit", transition: "all .2s" }}>
                  <div style={{ fontSize: 18 }}>{c.icon}</div>
                  <div style={{ fontSize: 9, fontWeight: 700, color: f.category === c.id ? "#fff" : "#333", marginTop: 2 }}>{c.id}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 13, borderRadius: 14, border: "1px solid #1e1e30", background: "transparent", color: "#444", cursor: "pointer", fontFamily: "inherit", fontSize: 14 }}>
            Cancel
          </button>
          <button onClick={() => {
            if (f.title.trim()) {
              onSave({ ...f, id: f.id || uid(), createdAt: f.createdAt || Date.now(), linkedTasks: f.linkedTasks || [] });
              onClose();
            }
          }} style={{ flex: 2, padding: 13, borderRadius: 14, border: "none", background: f.title.trim() ? `linear-gradient(135deg,${gt?.color || "#6366f1"},#a855f7)` : "#1a1a2e", color: f.title.trim() ? "#fff" : "#333", fontWeight: 800, cursor: f.title.trim() ? "pointer" : "not-allowed", fontFamily: "inherit", fontSize: 14, transition: "all .2s" }}>
            {initial?.id ? "Update Goal 🎯" : "Create Goal 🚀"}
          </button>
        </div>
      </div>
    </div>
  );
}
