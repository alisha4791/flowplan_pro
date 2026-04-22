import { useState } from "react";
import { uid, todayStr, CATEGORIES, PRIORITIES, PRIO, GOAL_TYPES, LS, addDays } from "../utils";
import { UrgencyBadge, DeadlineBar } from "./UrgencyBadge";

export default function TaskForm({ initial, goals, onSave, onClose }) {
  const [f, setF] = useState({
    title: "", description: "", deadline: todayStr(),
    duration: 30, category: "Work", priority: "Medium", goalId: "",
    ...initial,
  });
  const s = (k, v) => setF(p => ({ ...p, [k]: v }));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.88)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 900, padding: 20, fontFamily: "'Nunito',sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg,#0f0f1a,#141420)", border: "1px solid #2a2a40", borderRadius: 24, padding: 30, width: 500, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 40px 100px rgba(0,0,0,.9)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
            {initial?.id ? "✏️" : "➕"}
          </div>
          <h2 style={{ color: "#fff", fontWeight: 900, fontSize: 19, margin: 0, fontFamily: "'Syne',sans-serif" }}>
            {initial?.id ? "Edit Task" : "New Task"}
          </h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Title */}
          <div>
            <label style={LS.label}>Title *</label>
            <input value={f.title} onChange={e => s("title", e.target.value)} autoFocus placeholder="What needs to be done?"
              style={{ ...LS.input, border: `1px solid ${f.title ? "#6366f155" : "#1e1e30"}` }} />
          </div>

          {/* Description */}
          <div>
            <label style={LS.label}>Description</label>
            <textarea value={f.description} onChange={e => s("description", e.target.value)} rows={2} placeholder="Optional details..."
              style={{ ...LS.input, resize: "vertical" }} />
          </div>

          {/* Deadline + Duration */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={LS.label}>Deadline</label>
              <input type="date" value={f.deadline} onChange={e => s("deadline", e.target.value)} style={LS.input} />
              {f.deadline && (
                <div style={{ marginTop: 6 }}>
                  <UrgencyBadge deadline={f.deadline} createdAt={f.createdAt || todayStr()} compact />
                </div>
              )}
            </div>
            <div>
              <label style={LS.label}>Duration (min)</label>
              <input type="number" value={f.duration} onChange={e => s("duration", +e.target.value)} min={5} max={480} style={LS.input} />
            </div>
          </div>

          {/* Deadline bar preview */}
          {f.deadline && <DeadlineBar deadline={f.deadline} createdAt={f.createdAt || todayStr()} />}

          {/* Category */}
          <div>
            <label style={LS.label}>Category</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 6 }}>
              {CATEGORIES.map(c => (
                <button key={c.id} onClick={() => s("category", c.id)}
                  style={{ padding: "10px 4px", borderRadius: 12, border: `1px solid ${f.category === c.id ? "transparent" : "#1e1e30"}`, background: f.category === c.id ? c.gradient : "#0a0a14", cursor: "pointer", fontFamily: "inherit", transition: "all .2s", transform: f.category === c.id ? "scale(1.05)" : "scale(1)" }}>
                  <div style={{ fontSize: 18 }}>{c.icon}</div>
                  <div style={{ fontSize: 9, fontWeight: 700, color: f.category === c.id ? "#fff" : "#333", marginTop: 2 }}>{c.id}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label style={LS.label}>Priority</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 }}>
              {PRIORITIES.map(p => (
                <button key={p} onClick={() => s("priority", p)}
                  style={{ padding: "9px 4px", borderRadius: 12, border: `1px solid ${f.priority === p ? "transparent" : "#1e1e30"}`, background: f.priority === p ? PRIO[p].gradient : "#0a0a14", cursor: "pointer", fontFamily: "inherit", transition: "all .2s", transform: f.priority === p ? "scale(1.04)" : "scale(1)" }}>
                  <div style={{ fontSize: 15 }}>{PRIO[p].icon}</div>
                  <div style={{ fontSize: 9, fontWeight: 700, color: f.priority === p ? "#fff" : "#333", marginTop: 2 }}>{p}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Link to Goal */}
          {goals && goals.length > 0 && (
            <div>
              <label style={LS.label}>Link to Goal (optional)</label>
              <select value={f.goalId || ""} onChange={e => s("goalId", e.target.value)}
                style={{ ...LS.input, cursor: "pointer" }}>
                <option value="">— No goal —</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>
                    {GOAL_TYPES.find(t => t.id === g.type)?.icon} {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 12, borderRadius: 14, border: "1px solid #1e1e30", background: "transparent", color: "#444", cursor: "pointer", fontFamily: "inherit", fontSize: 14 }}>
            Cancel
          </button>
          <button onClick={() => {
            if (f.title.trim()) {
              onSave({ ...f, id: f.id || uid(), completed: f.completed || false, createdAt: f.createdAt || Date.now() });
              onClose();
            }
          }} style={{ flex: 2, padding: 12, borderRadius: 14, border: "none", background: f.title.trim() ? "linear-gradient(135deg,#6366f1,#a855f7)" : "#1a1a2e", color: f.title.trim() ? "#fff" : "#333", fontWeight: 800, cursor: f.title.trim() ? "pointer" : "not-allowed", fontFamily: "inherit", fontSize: 14, transition: "all .2s" }}>
            {initial?.id ? "Update ✓" : "Create ✨"}
          </button>
        </div>
      </div>
    </div>
  );
}
