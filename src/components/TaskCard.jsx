import { useState } from "react";
import { CATEGORIES, PRIO, getUrgency } from "../utils";
import { UrgencyBadge, DeadlineBar } from "./UrgencyBadge";

export default function TaskCard({ task, goals, onToggle, onEdit, onDelete }) {
  const cat = CATEGORIES.find(c => c.id === task.category);
  const u = getUrgency(task.deadline, task.createdAt);
  const linkedGoal = goals?.find(g => g.id === task.goalId);
  const [hov, setHov] = useState(false);

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: task.completed ? "#09090f" : hov ? "#141428" : "#0f0f1a",
        borderRadius: 14,
        border: `1px solid ${u.level === "overdue" ? "#ef233c66" : hov && !task.completed ? u.color + "44" : "#1e1e30"}`,
        padding: "14px 16px", marginBottom: 8,
        opacity: task.completed ? 0.5 : 1,
        transition: "all .22s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Checkbox */}
        <button onClick={() => onToggle(task.id)}
          style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${task.completed ? "#10b981" : u.level === "overdue" ? "#ef233c" : PRIO[task.priority]?.color}`, background: task.completed ? "#10b98122" : "transparent", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#10b981", transition: "all .2s" }}>
          {task.completed && "✓"}
        </button>

        {/* Category icon */}
        <div style={{ width: 36, height: 36, borderRadius: 10, background: cat?.gradient || "#1e1e30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
          {cat?.icon || "📌"}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, color: task.completed ? "#333" : "#e0e0e0", textDecoration: task.completed ? "line-through" : "none", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {task.title}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 3, flexWrap: "wrap" }}>
            <span style={{ fontSize: 10, color: cat?.color }}>{cat?.icon} {task.category}</span>
            <span style={{ fontSize: 10, color: "#444" }}>⏱ {task.duration}m</span>
            {linkedGoal && <span style={{ fontSize: 10, color: "#a855f7" }}>🎯 {linkedGoal.title.slice(0, 20)}</span>}
          </div>
        </div>

        {/* Right badges + actions */}
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <UrgencyBadge deadline={task.deadline} createdAt={task.createdAt} compact />
          <span style={{ padding: "3px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: PRIO[task.priority]?.color + "20", color: PRIO[task.priority]?.color }}>
            {PRIO[task.priority]?.icon}
          </span>
          {hov && (
            <>
              <button onClick={() => onEdit(task)} style={{ background: "#1a1a2e", border: "1px solid #2a2a40", borderRadius: 8, padding: "4px 8px", color: "#555", cursor: "pointer", fontSize: 11 }}>✏️</button>
              <button onClick={() => onDelete(task.id)} style={{ background: "#140a0a", border: "1px solid #ef233c44", borderRadius: 8, padding: "4px 8px", color: "#ef233c", cursor: "pointer", fontSize: 11 }}>🗑</button>
            </>
          )}
        </div>
      </div>

      {/* Deadline bar */}
      {!task.completed && task.deadline && (
        <DeadlineBar deadline={task.deadline} createdAt={task.createdAt} />
      )}
    </div>
  );
}
