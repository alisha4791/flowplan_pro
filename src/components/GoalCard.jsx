import { useState } from "react";
import { CATEGORIES, GOAL_TYPES, daysBetween, todayStr, fmtDate } from "../utils";
import { UrgencyBadge } from "./UrgencyBadge";

export default function GoalCard({ goal, tasks, onEdit, onDelete, onToggleDone }) {
  const gt = GOAL_TYPES.find(g => g.id === goal.type);
  const cat = CATEGORIES.find(c => c.id === goal.category);
  const linked = tasks.filter(t => t.goalId === goal.id);
  const doneTasks = linked.filter(t => t.completed);
  const progress = goal.targetCount > 0 ? Math.min(100, Math.round(doneTasks.length / goal.targetCount * 100)) : 0;
  const timeU = { color: "#6366f1" }; // fallback
  const isComplete = goal.completed;
  const [expanded, setExpanded] = useState(false);
  const daysLeft = daysBetween(todayStr(), goal.endDate);

  const urgencyColor = isComplete ? "#10b981" : daysLeft < 0 ? "#ef233c" : daysLeft <= 3 ? "#f97316" : daysLeft <= 7 ? "#eab308" : gt?.color || "#6366f1";

  return (
    <div style={{ background: isComplete ? "#0a0d0a" : "#0f0f1a", border: `1px solid ${urgencyColor}44`, borderRadius: 18, padding: 20, marginBottom: 12, transition: "all .25s", opacity: isComplete ? 0.7 : 1 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: gt ? `${gt.color}22` : "#1a1a2e", border: `1px solid ${gt?.color || "#333"}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
          {gt?.icon || "🎯"}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, fontWeight: 800, color: isComplete ? "#555" : "#fff", textDecoration: isComplete ? "line-through" : "none" }}>{goal.title}</span>
            <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: (gt?.color || "#6366f1") + "22", color: gt?.color || "#6366f1", fontWeight: 700 }}>{gt?.label}</span>
            {cat && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: cat.color + "22", color: cat.color, fontWeight: 700 }}>{cat.icon} {cat.id}</span>}
          </div>
          {goal.description && <div style={{ fontSize: 12, color: "#444", marginTop: 3 }}>{goal.description}</div>}
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button onClick={() => onToggleDone(goal.id)} style={{ background: isComplete ? "#10b98122" : "transparent", border: `1px solid ${isComplete ? "#10b981" : "#2a2a40"}`, borderRadius: 8, padding: "5px 9px", color: isComplete ? "#10b981" : "#444", cursor: "pointer", fontSize: 12 }}>
            {isComplete ? "✓" : "○"}
          </button>
          <button onClick={() => onEdit(goal)} style={{ background: "transparent", border: "1px solid #2a2a40", borderRadius: 8, padding: "5px 9px", color: "#444", cursor: "pointer", fontSize: 12 }}>✏️</button>
          <button onClick={() => onDelete(goal.id)} style={{ background: "transparent", border: "1px solid #ef233c44", borderRadius: 8, padding: "5px 9px", color: "#ef233c", cursor: "pointer", fontSize: 12 }}>🗑</button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 11 }}>
          <span style={{ color: "#555" }}>{doneTasks.length} / {goal.targetCount} tasks</span>
          <span style={{ color: progress >= 100 ? "#10b981" : urgencyColor, fontWeight: 700 }}>{progress}% complete</span>
        </div>
        <div style={{ background: "#1a1a2e", borderRadius: 99, height: 8, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 99, background: progress >= 100 ? "linear-gradient(90deg,#10b981,#059669)" : `linear-gradient(90deg,${urgencyColor},${gt?.color || "#6366f1"})`, width: `${progress}%`, transition: "width 1s ease", boxShadow: `0 0 10px ${urgencyColor}66` }} />
        </div>
      </div>

      {/* Meta row */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <UrgencyBadge deadline={goal.endDate} createdAt={goal.startDate} compact />
        <span style={{ fontSize: 11, color: "#333" }}>📅 {fmtDate(goal.startDate)} → {fmtDate(goal.endDate)}</span>
        {linked.length > 0 && <span style={{ fontSize: 11, color: "#555" }}>{linked.length} linked task{linked.length > 1 ? "s" : ""}</span>}
        <button onClick={() => setExpanded(!expanded)} style={{ marginLeft: "auto", background: "transparent", border: "none", color: "#333", cursor: "pointer", fontSize: 11 }}>
          {expanded ? "▲ Less" : "▼ Details"}
        </button>
      </div>

      {/* Expanded linked tasks */}
      {expanded && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1a1a2e" }}>
          <div style={{ fontSize: 11, color: "#444", marginBottom: 8, fontWeight: 700 }}>LINKED TASKS</div>
          {linked.length === 0 && <div style={{ fontSize: 12, color: "#333", padding: "8px 0" }}>No tasks linked. Set goalId when creating tasks.</div>}
          {linked.slice(0, 8).map(t => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #0f0f1a" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.completed ? "#10b981" : "#ef233c", flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: t.completed ? "#444" : "#aaa", textDecoration: t.completed ? "line-through" : "none", flex: 1 }}>{t.title}</span>
              <UrgencyBadge deadline={t.deadline} createdAt={t.createdAt} compact />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
