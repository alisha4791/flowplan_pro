import { getUrgency } from "../utils";

export function UrgencyBadge({ deadline, createdAt, compact = false }) {
  const u = getUrgency(deadline, createdAt);
  if (u.level === "none") return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: compact ? 4 : 6, padding: compact ? "2px 8px" : "4px 12px", borderRadius: 20, background: u.color + "20", border: `1px solid ${u.color}44`, whiteSpace: "nowrap" }}>
      <span style={{ fontSize: compact ? 10 : 12 }}>{u.icon}</span>
      <span style={{ fontSize: compact ? 10 : 11, fontWeight: 700, color: u.color }}>{u.label}</span>
    </div>
  );
}

export function DeadlineBar({ deadline, createdAt }) {
  const u = getUrgency(deadline, createdAt);
  if (u.level === "none") return null;
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, fontSize: 10, color: "#444" }}>
        <span>Deadline progress</span>
        <span style={{ color: u.color }}>{u.pct}% of time elapsed</span>
      </div>
      <div style={{ background: "#1a1a2e", borderRadius: 99, height: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 99, background: u.color, width: `${u.pct}%`, transition: "width .8s ease", boxShadow: `0 0 6px ${u.color}88` }} />
      </div>
    </div>
  );
}
