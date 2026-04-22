import { CATEGORIES, GOAL_TYPES, getUrgency, daysBetween, todayStr, fmtDate, LS } from "../utils";

export function SixMonthChart({ tasks }) {
  const months = Array.from({ length: 6 }, (_, i) => i - 5);
  const data = months.map(offset => {
    const d = new Date(); d.setMonth(d.getMonth() + offset);
    const y = d.getFullYear(), m = d.getMonth();
    const created = tasks.filter(t => { const td = new Date(t.createdAt); return td.getFullYear() === y && td.getMonth() === m; }).length;
    const done = tasks.filter(t => { if (!t.completed) return false; const td = new Date(t.createdAt); return td.getFullYear() === y && td.getMonth() === m; }).length;
    return { label: d.toLocaleDateString("en-US", { month: "short" }), created, done, isNow: offset === 0 };
  });
  const maxVal = Math.max(...data.map(d => d.created), 1);
  const totalTime = tasks.reduce((s, t) => s + (t.duration || 0), 0);
  const doneTime = tasks.filter(t => t.completed).reduce((s, t) => s + (t.duration || 0), 0);

  return (
    <div style={{ ...LS.card }}>
      <div style={{ fontSize: 15, fontWeight: 800, fontFamily: "'Syne',sans-serif", marginBottom: 4 }}>📈 6-Month Activity</div>
      <div style={{ fontSize: 11, color: "#444", marginBottom: 20 }}>Tasks created vs completed per month</div>
      <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 120, marginBottom: 12 }}>
        {data.map((d, i) => {
          const h = Math.round((d.created / maxVal) * 100);
          const dh = Math.round((d.done / maxVal) * 100);
          return (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              {d.created > 0 && <div style={{ fontSize: 10, color: "#555", fontWeight: 700 }}>{d.created}</div>}
              <div style={{ width: "100%", display: "flex", gap: 2, alignItems: "flex-end", height: 90 }}>
                <div style={{ flex: 1, background: "#6366f144", borderRadius: "4px 4px 0 0", height: `${h}%`, minHeight: d.created ? 4 : 0, transition: "height .8s ease", position: "relative" }}>
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "#6366f1", borderRadius: "4px 4px 0 0", height: `${h ? Math.round((dh / h) * 100) : 0}%`, minHeight: d.done ? 4 : 0 }} />
                </div>
              </div>
              <div style={{ fontSize: 9, color: d.isNow ? "#a5b4fc" : "#333", fontWeight: d.isNow ? 800 : 400 }}>{d.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#555" }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#6366f144" }} /> Created
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#555" }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#6366f1" }} /> Completed
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div style={{ background: "#0a0a14", borderRadius: 12, padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "#444", marginBottom: 4 }}>Total time invested</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#6366f1" }}>{Math.round(totalTime / 60)}h</div>
          <div style={{ fontSize: 10, color: "#333" }}>{totalTime} minutes planned</div>
        </div>
        <div style={{ background: "#0a0a14", borderRadius: 12, padding: "12px 16px" }}>
          <div style={{ fontSize: 11, color: "#444", marginBottom: 4 }}>Time on completed tasks</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>{Math.round(doneTime / 60)}h</div>
          <div style={{ fontSize: 10, color: "#333" }}>{Math.round(totalTime ? doneTime / totalTime * 100 : 0)}% delivered</div>
        </div>
      </div>
    </div>
  );
}

export function TimeBreakdown({ tasks }) {
  const data = CATEGORIES.map(c => ({
    ...c,
    total: tasks.filter(t => t.category === c.id).reduce((s, t) => s + (t.duration || 0), 0),
    done:  tasks.filter(t => t.category === c.id && t.completed).reduce((s, t) => s + (t.duration || 0), 0),
    count: tasks.filter(t => t.category === c.id).length,
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const maxT = Math.max(...data.map(d => d.total), 1);

  return (
    <div style={{ ...LS.card }}>
      <div style={{ fontSize: 15, fontWeight: 800, fontFamily: "'Syne',sans-serif", marginBottom: 4 }}>⏱ Time Investment</div>
      <div style={{ fontSize: 11, color: "#444", marginBottom: 18 }}>How much time you're putting into each category</div>
      {data.length === 0 && <div style={{ color: "#222", fontSize: 13, textAlign: "center", padding: "20px 0" }}>Add tasks with durations to see your time breakdown</div>}
      {data.map(c => (
        <div key={c.id} style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ fontSize: 16 }}>{c.icon}</span>
              <span style={{ fontSize: 12, color: "#ccc", fontWeight: 700 }}>{c.id}</span>
              <span style={{ fontSize: 10, color: "#333" }}>{c.count} tasks</span>
            </div>
            <div style={{ display: "flex", gap: 8, fontSize: 11 }}>
              <span style={{ color: c.color, fontWeight: 700 }}>{Math.round(c.total / 60)}h {c.total % 60}m</span>
              <span style={{ color: "#333" }}>(done: {Math.round(c.done / 60)}h)</span>
            </div>
          </div>
          <div style={{ background: "#1a1a2e", borderRadius: 99, height: 8, overflow: "hidden", position: "relative" }}>
            <div style={{ height: "100%", borderRadius: 99, background: c.gradient, width: `${(c.total / maxT) * 100}%`, opacity: 0.4, transition: "width 1s ease" }} />
            <div style={{ position: "absolute", top: 0, left: 0, height: "100%", borderRadius: 99, background: c.gradient, width: `${(c.done / maxT) * 100}%`, transition: "width 1s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3, fontSize: 9, color: "#333" }}>
            <span>Planned: {Math.round(c.total / 60)}h</span>
            <span>Completed: {c.total ? Math.round(c.done / c.total * 100) : 0}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SmartPredictions({ tasks, goals }) {
  const today = todayStr();
  const pending = tasks.filter(t => !t.completed);

  const likelyToday = pending.filter(t => {
    const u = getUrgency(t.deadline, t.createdAt);
    return ["overdue", "today", "tomorrow"].includes(u.level);
  }).sort((a, b) => {
    const order = { overdue: 0, today: 1, tomorrow: 2 };
    return (order[getUrgency(a.deadline, a.createdAt).level] || 9) - (order[getUrgency(b.deadline, b.createdAt).level] || 9);
  });

  const timeNeeded = likelyToday.reduce((s, t) => s + (t.duration || 30), 0);
  const overdueGoals = goals.filter(g => !g.completed && daysBetween(today, g.endDate) < 0);
  const atRiskGoals  = goals.filter(g => !g.completed && daysBetween(today, g.endDate) >= 0 && daysBetween(today, g.endDate) <= 7);

  return (
    <div style={{ background: "linear-gradient(135deg,#1a1020,#0f0a1a)", border: "1px solid #f9731644", borderRadius: 18, padding: 22 }}>
      <div style={{ fontSize: 15, fontWeight: 800, fontFamily: "'Syne',sans-serif", marginBottom: 4, color: "#fff" }}>🔮 Smart Predictions</div>
      <div style={{ fontSize: 11, color: "#444", marginBottom: 18 }}>AI analysis of your workload</div>

      {/* Likely today */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#f97316" }}>⚡ Likely Due Today</div>
          {timeNeeded > 0 && <div style={{ fontSize: 11, color: "#555" }}>~{Math.round(timeNeeded / 60)}h {timeNeeded % 60}m needed</div>}
        </div>
        {likelyToday.length === 0 && <div style={{ fontSize: 12, color: "#333", padding: "8px 0" }}>✅ Nothing urgent today!</div>}
        {likelyToday.slice(0, 5).map(t => {
          const u = getUrgency(t.deadline, t.createdAt);
          const cat = CATEGORIES.find(c => c.id === t.category);
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: u.color + "10", border: `1px solid ${u.color}33`, borderRadius: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 14 }}>{u.icon}</span>
              <span style={{ fontSize: 12, color: "#ddd", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
              <span style={{ fontSize: 10, color: cat?.color }}>{cat?.icon}</span>
              <span style={{ fontSize: 10, color: u.color, fontWeight: 700, whiteSpace: "nowrap" }}>{u.label}</span>
              <span style={{ fontSize: 10, color: "#444" }}>{t.duration}m</span>
            </div>
          );
        })}
      </div>

      {/* At-risk goals */}
      {(overdueGoals.length > 0 || atRiskGoals.length > 0) && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#ef233c", marginBottom: 10 }}>⚠️ Goals At Risk</div>
          {overdueGoals.map(g => (
            <div key={g.id} style={{ padding: "8px 12px", background: "#ef233c12", border: "1px solid #ef233c33", borderRadius: 10, marginBottom: 6, display: "flex", gap: 10, alignItems: "center" }}>
              <span>🚨</span>
              <span style={{ fontSize: 12, color: "#ddd", flex: 1 }}>{g.title}</span>
              <span style={{ fontSize: 10, color: "#ef233c", fontWeight: 700 }}>Overdue</span>
            </div>
          ))}
          {atRiskGoals.map(g => (
            <div key={g.id} style={{ padding: "8px 12px", background: "#f9731612", border: "1px solid #f9731633", borderRadius: 10, marginBottom: 6, display: "flex", gap: 10, alignItems: "center" }}>
              <span>⏰</span>
              <span style={{ fontSize: 12, color: "#ddd", flex: 1 }}>{g.title}</span>
              <span style={{ fontSize: 10, color: "#f97316", fontWeight: 700 }}>{daysBetween(today, g.endDate)}d left</span>
            </div>
          ))}
        </div>
      )}

      {/* Insight */}
      <div style={{ padding: "12px 16px", background: "#141420", borderRadius: 12, marginTop: 8 }}>
        <div style={{ fontSize: 12, color: "#aaa", lineHeight: 1.6 }}>
          {likelyToday.length === 0 && overdueGoals.length === 0
            ? "✅ Your schedule looks clear! Great time to work on long-term goals."
            : likelyToday.length > 3
            ? `⚡ Heavy day ahead — ${likelyToday.length} urgent items. Consider rescheduling lower-priority tasks.`
            : `🎯 You have ${likelyToday.length} priority item${likelyToday.length > 1 ? "s" : ""} today. Focus on those first.`}
        </div>
      </div>
    </div>
  );
}
