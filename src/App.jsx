import { useState, useEffect } from "react";
import { uid, todayStr, getUrgency, daysBetween, fmtDate, CATEGORIES, PRIO, PRIORITIES, GOAL_TYPES, MOTIVATIONAL, LS } from "./utils";
import Confetti from "./components/Confetti";
import Onboarding from "./components/Onboarding";
import TaskCard from "./components/TaskCard";
import TaskForm from "./components/TaskForm";
import GoalCard from "./components/GoalCard";
import GoalForm from "./components/GoalForm";
import FocusTimer from "./components/FocusTimer";
import { SixMonthChart, TimeBreakdown, SmartPredictions } from "./components/Analytics";
import { UrgencyBadge } from "./components/UrgencyBadge";

export default function App() {
  const [user,       setUser]       = useState(() => { try { return JSON.parse(localStorage.getItem("fp_user") || "null"); } catch { return null; } });
  const [tasks,      setTasks]      = useState(() => { try { return JSON.parse(localStorage.getItem("fp_tasks") || "[]"); } catch { return []; } });
  const [goals,      setGoals]      = useState(() => { try { return JSON.parse(localStorage.getItem("fp_goals") || "[]"); } catch { return []; } });
  const [view,       setView]       = useState("dashboard");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editTask,   setEditTask]   = useState(null);
  const [editGoal,   setEditGoal]   = useState(null);
  const [showTimer,  setShowTimer]  = useState(false);
  const [confetti,   setConfetti]   = useState(false);
  const [toast,      setToast]      = useState(null);
  const [goalFilter, setGoalFilter] = useState("all");
  const [taskFilter, setTaskFilter] = useState("all");
  const [search,     setSearch]     = useState("");
  const [streak,     setStreak]     = useState(() => parseInt(localStorage.getItem("fp_streak") || "0"));
  const [motivIdx,   setMotivIdx]   = useState(0);

  useEffect(() => { localStorage.setItem("fp_tasks", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem("fp_goals", JSON.stringify(goals)); }, [goals]);
  useEffect(() => { if (user) localStorage.setItem("fp_user", JSON.stringify(user)); }, [user]);
  useEffect(() => { const t = setInterval(() => setMotivIdx(i => (i + 1) % MOTIVATIONAL.length), 8000); return () => clearInterval(t); }, []);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3200); };

  const handleOnboardingComplete = (answers) => {
    setUser(answers);
    setConfetti(true);
    setTimeout(() => setConfetti(false), 4000);
  };

  // Task CRUD
  const saveTask = (t) => {
    setTasks(p => { const i = p.findIndex(x => x.id === t.id); return i >= 0 ? p.map(x => x.id === t.id ? t : x) : [...p, t]; });
    notify("Task saved! ✨");
  };
  const deleteTask = (id) => { if (window.confirm("Delete task?")) { setTasks(p => p.filter(t => t.id !== id)); notify("Deleted 🗑"); } };
  const toggleTask = (id) => {
    const task = tasks.find(t => t.id === id);
    setTasks(p => p.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    if (!task?.completed) {
      setConfetti(true); setTimeout(() => setConfetti(false), 3500);
      setStreak(s => { const n = s + 1; localStorage.setItem("fp_streak", n); return n; });
      notify(`🎉 "${task?.title?.slice(0, 28)}" done! 🔥 ${streak + 1} streak`);
    }
  };

  // Goal CRUD
  const saveGoal = (g) => {
    setGoals(p => { const i = p.findIndex(x => x.id === g.id); return i >= 0 ? p.map(x => x.id === g.id ? g : x) : [...p, g]; });
    notify("Goal saved! 🎯");
  };
  const deleteGoal = (id) => { if (window.confirm("Delete goal?")) { setGoals(p => p.filter(g => g.id !== id)); notify("Goal deleted 🗑"); } };
  const toggleGoalDone = (id) => setGoals(p => p.map(g => g.id === id ? { ...g, completed: !g.completed } : g));

  // ─── Computed ───────────────────────────────────────────────────────────────
  const today      = todayStr();
  const done       = tasks.filter(t => t.completed);
  const pending    = tasks.filter(t => !t.completed);
  const rate       = tasks.length ? Math.round(done.length / tasks.length * 100) : 0;
  const overdueCount = pending.filter(t => getUrgency(t.deadline, t.createdAt).level === "overdue").length;
  const todayCount   = pending.filter(t => ["today","overdue"].includes(getUrgency(t.deadline, t.createdAt).level)).length;
  const totalTimeMin = tasks.reduce((s, t) => s + (t.duration || 0), 0);
  const doneTimeMin  = done.reduce((s, t) => s + (t.duration || 0), 0);

  const filteredTasks = tasks.filter(t => {
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (taskFilter === "overdue")  return !t.completed && getUrgency(t.deadline, t.createdAt).level === "overdue";
    if (taskFilter === "today")    return !t.completed && ["today","overdue"].includes(getUrgency(t.deadline, t.createdAt).level);
    if (taskFilter === "upcoming") return !t.completed && ["tomorrow","urgent","soon"].includes(getUrgency(t.deadline, t.createdAt).level);
    if (taskFilter === "completed") return t.completed;
    if (CATEGORIES.some(c => c.id === taskFilter)) return t.category === taskFilter;
    return true;
  }).sort((a, b) => {
    if (["all","today","overdue"].includes(taskFilter)) {
      const order = { overdue:0,today:1,tomorrow:2,urgent:3,soon:4,normal:5,far:6,none:7 };
      return (order[getUrgency(a.deadline,a.createdAt).level]||7) - (order[getUrgency(b.deadline,b.createdAt).level]||7);
    }
    return 0;
  });

  const filteredGoals = goals.filter(g => {
    if (goalFilter === "all")    return true;
    if (goalFilter === "active") return !g.completed;
    if (goalFilter === "done")   return g.completed;
    return g.type === goalFilter;
  });

  const motiv = MOTIVATIONAL[motivIdx];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";

  const NAV = [
    { id:"dashboard", icon:"⚡", label:"Dashboard" },
    { id:"tasks",     icon:"📋", label:"Tasks", badge: overdueCount > 0 ? overdueCount : null, badgeColor:"#ef233c" },
    { id:"goals",     icon:"🎯", label:"Goals" },
    { id:"analytics", icon:"📊", label:"Analytics" },
  ];

  // ─── Render ─────────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <>
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Syne:wght@700;800&display=swap" rel="stylesheet"/>
        <Confetti active={confetti} onDone={() => setConfetti(false)}/>
        <Onboarding onComplete={handleOnboardingComplete}/>
      </>
    );
  }

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Syne:wght@700;800&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes slideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideR{from{opacity:0;transform:translateX(36px)}to{opacity:1;transform:translateX(0)}}
        @keyframes glow{0%,100%{box-shadow:0 0 18px #6366f133}50%{box-shadow:0 0 36px #6366f166}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(1);opacity:.3}
        select option{background:#0a0a14;color:#fff;}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#0a0a12}::-webkit-scrollbar-thumb{background:#1e1e30;border-radius:2px}
      `}</style>

      <Confetti active={confetti} onDone={() => setConfetti(false)}/>
      {showTaskForm && <TaskForm initial={editTask} goals={goals} onSave={saveTask} onClose={() => { setShowTaskForm(false); setEditTask(null); }}/>}
      {showGoalForm && <GoalForm initial={editGoal} onSave={saveGoal} onClose={() => { setShowGoalForm(false); setEditGoal(null); }}/>}
      {showTimer    && <FocusTimer onClose={() => setShowTimer(false)}/>}

      {toast && (
        <div style={{ position:"fixed", top:20, right:20, padding:"12px 22px", background:"linear-gradient(135deg,#10b981,#059669)", borderRadius:14, color:"#fff", fontWeight:700, fontSize:13, zIndex:9998, animation:"slideR .3s ease", fontFamily:"'Nunito',sans-serif", boxShadow:"0 8px 32px rgba(0,0,0,.6)" }}>
          {toast}
        </div>
      )}

      <div style={{ minHeight:"100vh", background:"linear-gradient(150deg,#04040e,#06060f,#040410)", fontFamily:"'Nunito',sans-serif", color:"#fff", display:"flex" }}>

        {/* ─── Sidebar ─── */}
        <div style={{ width:248, background:"rgba(5,5,16,.97)", borderRight:"1px solid #1a1a2e", padding:"22px 14px", display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh", flexShrink:0 }}>
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28, padding:"0 6px" }}>
            <div style={{ width:42, height:42, borderRadius:14, background:"linear-gradient(135deg,#6366f1,#a855f7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, animation:"glow 3s infinite", flexShrink:0 }}>⚡</div>
            <div>
              <div style={{ fontSize:19, fontWeight:900, fontFamily:"'Syne',sans-serif", background:"linear-gradient(135deg,#a5b4fc,#d8b4fe)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>FlowPlan</div>
              <div style={{ fontSize:9, color:"#2a2a40", letterSpacing:2 }}>PRODUCTIVITY OS</div>
            </div>
          </div>

          {/* User chip */}
          <div style={{ background:"linear-gradient(135deg,#1a1530,#0f1520)", border:"1px solid #2a2a40", borderRadius:14, padding:"12px 14px", marginBottom:20, display:"flex", gap:10, alignItems:"center" }}>
            <div style={{ width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#a855f7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, fontWeight:900, color:"#fff", flexShrink:0 }}>
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, fontWeight:800, color:"#fff", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
              <div style={{ fontSize:10, color:"#444" }}>{user.role || "User"}</div>
            </div>
            <button onClick={() => { if (window.confirm("Reset profile & start onboarding?")) { localStorage.removeItem("fp_user"); setUser(null); } }} title="Reset profile"
              style={{ background:"transparent", border:"none", color:"#333", cursor:"pointer", fontSize:14, flexShrink:0 }}>✏️</button>
          </div>

          {/* Nav */}
          <nav style={{ display:"flex", flexDirection:"column", gap:3, flex:1 }}>
            {NAV.map(n => (
              <button key={n.id} onClick={() => setView(n.id)}
                style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 14px", borderRadius:14, border:"none", cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:13, fontWeight:view===n.id?800:600, background:view===n.id?"#6366f118":"transparent", color:view===n.id?"#a5b4fc":"#333", borderLeft:`3px solid ${view===n.id?"#6366f1":"transparent"}`, transition:"all .2s" }}>
                <span style={{ fontSize:16 }}>{n.icon}</span>
                <span>{n.label}</span>
                {n.badge && <span style={{ marginLeft:"auto", background:n.badgeColor, borderRadius:20, padding:"1px 7px", fontSize:10, fontWeight:900, color:"#fff" }}>{n.badge}</span>}
              </button>
            ))}
          </nav>

          {/* Tools */}
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:8 }}>
            <button onClick={() => setShowTimer(true)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 14px", borderRadius:14, border:"1px solid #1e1e30", background:"transparent", color:"#f59e0b", cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:13, fontWeight:700 }}>
              <span>⏱</span><span>Focus Timer</span>
            </button>
          </div>

          {/* Urgency indicator */}
          <div style={{ background:"#0f0f1a", border:"1px solid #1e1e30", borderRadius:12, padding:"12px 14px", marginTop:8 }}>
            <div style={{ fontSize:10, color:"#333", marginBottom:6, textTransform:"uppercase", letterSpacing:1 }}>Today's Urgency</div>
            <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
              {overdueCount > 0 && (
                <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:"#ef233c", animation:"pulse 1.5s infinite" }}/>
                  <span style={{ fontSize:11, color:"#ef233c", fontWeight:700 }}>{overdueCount} overdue</span>
                </div>
              )}
              <div style={{ display:"flex", alignItems:"center", gap:4 }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:"#f97316" }}/>
                <span style={{ fontSize:11, color:"#f97316", fontWeight:700 }}>{todayCount} today</span>
              </div>
            </div>
          </div>

          {/* Streak */}
          <div style={{ marginTop:8, padding:"12px 14px", background:"linear-gradient(135deg,#1a1020,#0f0f1a)", borderRadius:12, border:"1px solid #f9731633", textAlign:"center" }}>
            <div style={{ fontSize:24, fontWeight:900, background:"linear-gradient(135deg,#f97316,#f59e0b)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{streak}</div>
            <div style={{ fontSize:10, color:"#444" }}>🔥 Day Streak</div>
          </div>
        </div>

        {/* ─── Main Content ─── */}
        <div style={{ flex:1, padding:"26px 30px", overflowY:"auto" }}>

          {/* ══ DASHBOARD ══ */}
          {view === "dashboard" && (
            <div style={{ animation:"slideUp .4s ease" }}>
              <div style={{ marginBottom:24 }}>
                <div style={{ fontSize:25, fontWeight:900, fontFamily:"'Syne',sans-serif" }}>Good {greeting}, {user.name} 👋</div>
                <div style={{ color:"#333", fontSize:12, marginTop:4 }}>{new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</div>
              </div>

              {/* Motivational */}
              <div style={{ background:"linear-gradient(135deg,#1a1530,#0d1f18)", border:"1px solid #6366f133", borderRadius:16, padding:"16px 22px", marginBottom:22, display:"flex", alignItems:"center", gap:14 }}>
                <span style={{ fontSize:28 }}>{motiv.emoji}</span>
                <span style={{ color:"#c4b5fd", fontSize:14, fontStyle:"italic", fontWeight:600 }}>"{motiv.text}"</span>
              </div>

              {/* Stats grid */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:10, marginBottom:22 }}>
                {[
                  { label:"Total",    val:tasks.length,                                                          icon:"📋", col:"#6366f1" },
                  { label:"Done",     val:done.length,                                                           icon:"✅", col:"#10b981" },
                  { label:"Overdue",  val:overdueCount,                                                          icon:"🚨", col:"#ef233c", pulse:overdueCount>0 },
                  { label:"Due Today",val:todayCount,                                                            icon:"🔥", col:"#f97316" },
                  { label:"Goals",    val:goals.filter(g=>!g.completed).length,                                  icon:"🎯", col:"#a855f7" },
                  { label:"Time",     val:`${Math.round(totalTimeMin/60)}h`,                                     icon:"⏱", col:"#06b6d4" },
                ].map((s, i) => (
                  <div key={s.label} style={{ background:`${s.col}10`, border:`1px solid ${s.col}33`, borderRadius:14, padding:"14px 10px", animation:`slideUp ${.3+i*.05}s ease`, position:"relative" }}>
                    {s.pulse && <div style={{ position:"absolute", top:8, right:8, width:7, height:7, borderRadius:"50%", background:s.col, animation:"pulse 1.5s infinite" }}/>}
                    <div style={{ fontSize:20 }}>{s.icon}</div>
                    <div style={{ fontSize:24, fontWeight:900, color:s.col, marginTop:5, fontFamily:"'Syne',sans-serif" }}>{s.val}</div>
                    <div style={{ fontSize:9, color:"#333", marginTop:2 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Progress bar */}
              <div style={{ ...LS.card, marginBottom:20 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                  <span style={{ fontSize:15, fontWeight:800, fontFamily:"'Syne',sans-serif" }}>Overall Progress</span>
                  <span style={{ fontSize:28, fontWeight:900, fontFamily:"'Syne',sans-serif", background:"linear-gradient(135deg,#6366f1,#a855f7)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>{rate}%</span>
                </div>
                <div style={{ background:"#1a1a2e", borderRadius:99, height:10, overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:99, background:"linear-gradient(90deg,#6366f1,#a855f7,#10b981)", width:`${rate}%`, transition:"width 1.2s ease", boxShadow:"0 0 18px #6366f144" }}/>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:8, fontSize:11, color:"#333" }}>
                  <span>{done.length} completed · {Math.round(doneTimeMin/60)}h delivered</span>
                  <span>{pending.length} pending · {Math.round((totalTimeMin-doneTimeMin)/60)}h remaining</span>
                </div>
              </div>

              {/* 2-col row */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:20 }}>
                <SmartPredictions tasks={tasks} goals={goals}/>

                {/* Urgency heatmap */}
                <div style={{ ...LS.card }}>
                  <div style={{ fontSize:15, fontWeight:800, fontFamily:"'Syne',sans-serif", marginBottom:16 }}>🌡 Urgency Breakdown</div>
                  {[
                    { level:"overdue",  label:"Overdue",    col:"#ef233c" },
                    { level:"today",    label:"Due Today",  col:"#f97316" },
                    { level:"tomorrow", label:"Tomorrow",   col:"#f59e0b" },
                    { level:"urgent",   label:"2-3 Days",   col:"#eab308" },
                    { level:"soon",     label:"This Week",  col:"#06b6d4" },
                    { level:"normal",   label:"This Month", col:"#6366f1" },
                    { level:"far",      label:"Long Range", col:"#10b981" },
                  ].map(u => {
                    const cnt = pending.filter(t => getUrgency(t.deadline, t.createdAt).level === u.level).length;
                    return (
                      <div key={u.level} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:9 }}>
                        <div style={{ width:10, height:10, borderRadius:"50%", background:u.col, flexShrink:0 }}/>
                        <span style={{ fontSize:12, color:"#aaa", flex:1 }}>{u.label}</span>
                        <div style={{ width:80, background:"#1a1a2e", borderRadius:99, height:5, overflow:"hidden" }}>
                          <div style={{ height:"100%", background:u.col, borderRadius:99, width:`${pending.length?Math.min(100,cnt/pending.length*100*3):0}%`, transition:"width .8s" }}/>
                        </div>
                        <span style={{ fontSize:12, fontWeight:700, color:cnt>0?u.col:"#222", minWidth:20, textAlign:"right" }}>{cnt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Goal snapshot */}
              {goals.filter(g => !g.completed).length > 0 && (
                <div style={{ ...LS.card }}>
                  <div style={{ fontSize:15, fontWeight:800, fontFamily:"'Syne',sans-serif", marginBottom:16 }}>🎯 Active Goals Snapshot</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:12 }}>
                    {goals.filter(g => !g.completed).slice(0, 6).map(g => {
                      const gt = GOAL_TYPES.find(t => t.id === g.type);
                      const linked = tasks.filter(t => t.goalId === g.id);
                      const doneLT = linked.filter(t => t.completed).length;
                      const prog = g.targetCount > 0 ? Math.min(100, Math.round(doneLT / g.targetCount * 100)) : 0;
                      return (
                        <div key={g.id} onClick={() => setView("goals")} style={{ background:"#0a0a14", border:`1px solid ${gt?.color||"#1e1e30"}33`, borderRadius:12, padding:"14px 16px", cursor:"pointer" }}>
                          <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:8 }}>
                            <span style={{ fontSize:18 }}>{gt?.icon}</span>
                            <span style={{ fontSize:12, fontWeight:700, color:"#ddd", flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{g.title}</span>
                            <UrgencyBadge deadline={g.endDate} createdAt={g.startDate} compact/>
                          </div>
                          <div style={{ background:"#1a1a2e", borderRadius:99, height:5, overflow:"hidden", marginBottom:5 }}>
                            <div style={{ height:"100%", background:gt?.color||"#6366f1", borderRadius:99, width:`${prog}%`, transition:"width 1s" }}/>
                          </div>
                          <div style={{ fontSize:10, color:"#444" }}>{prog}% · {doneLT}/{g.targetCount} tasks</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══ TASKS ══ */}
          {view === "tasks" && (
            <div style={{ animation:"slideUp .4s ease" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div>
                  <div style={{ fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" }}>All Tasks</div>
                  <div style={{ color:"#333", fontSize:12, marginTop:3 }}>{filteredTasks.length} shown · sorted by urgency</div>
                </div>
                <button onClick={() => { setEditTask(null); setShowTaskForm(true); }} style={{ padding:"11px 24px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#6366f1,#a855f7)", color:"#fff", fontWeight:800, cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:14, boxShadow:"0 4px 20px #6366f133" }}>
                  + New Task
                </button>
              </div>

              {/* Filters */}
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:14 }}>
                {[
                  { id:"all",       label:"All",                  col:"#6366f1" },
                  { id:"overdue",   label:`🚨 Overdue (${overdueCount})`, col:"#ef233c" },
                  { id:"today",     label:`🔥 Today (${todayCount})`,     col:"#f97316" },
                  { id:"upcoming",  label:"⏰ Upcoming",           col:"#eab308" },
                  { id:"completed", label:"✅ Done",               col:"#10b981" },
                  ...CATEGORIES.map(c => ({ id:c.id, label:`${c.icon} ${c.id}`, col:c.color })),
                ].map(f => (
                  <button key={f.id} onClick={() => setTaskFilter(f.id)}
                    style={{ padding:"6px 14px", borderRadius:20, border:`1px solid ${taskFilter===f.id?f.col:"#1e1e30"}`, background:taskFilter===f.id?f.col+"22":"transparent", color:taskFilter===f.id?f.col:"#333", cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:11, fontWeight:700, transition:"all .2s" }}>
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div style={{ position:"relative", marginBottom:16 }}>
                <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#333", fontSize:15 }}>🔍</span>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..."
                  style={{ ...LS.input, paddingLeft:42 }}/>
              </div>

              {filteredTasks.length === 0 && (
                <div style={{ textAlign:"center", padding:"50px 0", color:"#222" }}>
                  <div style={{ fontSize:40, marginBottom:10 }}>📭</div>
                  <div>No tasks found</div>
                </div>
              )}
              {filteredTasks.map(t => (
                <TaskCard key={t.id} task={t} goals={goals} onToggle={toggleTask}
                  onEdit={task => { setEditTask(task); setShowTaskForm(true); }} onDelete={deleteTask}/>
              ))}
            </div>
          )}

          {/* ══ GOALS ══ */}
          {view === "goals" && (
            <div style={{ animation:"slideUp .4s ease" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
                <div>
                  <div style={{ fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" }}>Goals & Targets</div>
                  <div style={{ color:"#333", fontSize:12, marginTop:3 }}>Daily · Weekly · Monthly · Short-term · Long-term</div>
                </div>
                <button onClick={() => { setEditGoal(null); setShowGoalForm(true); }} style={{ padding:"11px 24px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#a855f7,#7c3aed)", color:"#fff", fontWeight:800, cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:14, boxShadow:"0 4px 20px #a855f733" }}>
                  + New Goal
                </button>
              </div>

              {/* Goal type overview */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10, marginBottom:22 }}>
                {GOAL_TYPES.map(gt => {
                  const gls    = goals.filter(g => g.type === gt.id);
                  const active  = gls.filter(g => !g.completed);
                  const overdue = active.filter(g => daysBetween(today, g.endDate) < 0);
                  const atRisk  = active.filter(g => daysBetween(today, g.endDate) >= 0 && daysBetween(today, g.endDate) <= 7);
                  return (
                    <button key={gt.id} onClick={() => setGoalFilter(gt.id)}
                      style={{ padding:"16px 10px", borderRadius:16, border:`1px solid ${goalFilter===gt.id?gt.color:"#1e1e30"}`, background:goalFilter===gt.id?`${gt.color}18`:"#0f0f1a", cursor:"pointer", fontFamily:"'Nunito',sans-serif", textAlign:"center", transition:"all .2s", transform:goalFilter===gt.id?"scale(1.04)":"scale(1)" }}>
                      <div style={{ fontSize:24, marginBottom:6 }}>{gt.icon}</div>
                      <div style={{ fontSize:11, fontWeight:800, color:goalFilter===gt.id?gt.color:"#555" }}>{gt.label}</div>
                      <div style={{ fontSize:18, fontWeight:900, color:gt.color, marginTop:4 }}>{active.length}</div>
                      <div style={{ fontSize:9, color:"#333" }}>{gls.length} total</div>
                      {(atRisk.length > 0 || overdue.length > 0) && <div style={{ fontSize:9, color:"#ef233c", marginTop:2 }}>⚠️ {overdue.length + atRisk.length} at risk</div>}
                    </button>
                  );
                })}
              </div>

              {/* Tabs */}
              <div style={{ display:"flex", gap:6, marginBottom:18 }}>
                {[{id:"all",label:"All"},{id:"active",label:"Active"},{id:"done",label:"Completed"}].map(f => (
                  <button key={f.id} onClick={() => setGoalFilter(f.id)}
                    style={{ padding:"7px 18px", borderRadius:20, border:`1px solid ${goalFilter===f.id?"#a855f7":"#1e1e30"}`, background:goalFilter===f.id?"#a855f722":"transparent", color:goalFilter===f.id?"#d8b4fe":"#333", cursor:"pointer", fontFamily:"'Nunito',sans-serif", fontSize:12, fontWeight:700, transition:"all .2s" }}>
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredGoals.length === 0 && (
                <div style={{ textAlign:"center", padding:"60px 0" }}>
                  <div style={{ fontSize:50, marginBottom:12 }}>🎯</div>
                  <div style={{ fontSize:16, fontWeight:700, color:"#333" }}>No goals yet</div>
                  <div style={{ color:"#222", marginTop:6, fontSize:13 }}>Create your first goal — daily, weekly, monthly, or long-term!</div>
                  <button onClick={() => { setEditGoal(null); setShowGoalForm(true); }} style={{ marginTop:16, padding:"12px 28px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#a855f7,#7c3aed)", color:"#fff", fontWeight:800, cursor:"pointer", fontFamily:"inherit", fontSize:14 }}>
                    + Create First Goal
                  </button>
                </div>
              )}
              {filteredGoals.map(g => (
                <GoalCard key={g.id} goal={g} tasks={tasks}
                  onEdit={goal => { setEditGoal(goal); setShowGoalForm(true); }}
                  onDelete={deleteGoal} onToggleDone={toggleGoalDone}/>
              ))}
            </div>
          )}

          {/* ══ ANALYTICS ══ */}
          {view === "analytics" && (
            <div style={{ animation:"slideUp .4s ease" }}>
              <div style={{ marginBottom:24 }}>
                <div style={{ fontSize:22, fontWeight:900, fontFamily:"'Syne',sans-serif" }}>📊 Deep Analytics</div>
                <div style={{ color:"#333", fontSize:12, marginTop:3 }}>Time investment · goal progress · 6-month trends</div>
              </div>

              {/* KPI */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:20 }}>
                {[
                  { l:"Completion",    v:`${rate}%`,                                   c:"#10b981" },
                  { l:"Time Invested", v:`${Math.round(totalTimeMin/60)}h`,             c:"#6366f1" },
                  { l:"Time Delivered",v:`${Math.round(doneTimeMin/60)}h`,              c:"#06b6d4" },
                  { l:"Active Goals",  v:goals.filter(g=>!g.completed).length,          c:"#a855f7" },
                ].map((s, i) => (
                  <div key={s.l} style={{ background:`${s.c}10`, border:`1px solid ${s.c}33`, borderRadius:16, padding:18, animation:`slideUp ${.3+i*.07}s ease`, textAlign:"center" }}>
                    <div style={{ fontSize:28, fontWeight:900, color:s.c, fontFamily:"'Syne',sans-serif" }}>{s.v}</div>
                    <div style={{ fontSize:11, color:"#333", marginTop:5 }}>{s.l}</div>
                  </div>
                ))}
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
                <SixMonthChart tasks={tasks}/>
                <TimeBreakdown tasks={tasks}/>
              </div>

              {/* Goal timeline */}
              <div style={{ ...LS.card, marginBottom:18 }}>
                <div style={{ fontSize:15, fontWeight:800, fontFamily:"'Syne',sans-serif", marginBottom:18 }}>🗺 Goal Completion by Type</div>
                {goals.length === 0 && <div style={{ color:"#222", fontSize:13, textAlign:"center", padding:"20px 0" }}>No goals yet. Add some in the Goals tab!</div>}
                {GOAL_TYPES.map(gt => {
                  const gls = goals.filter(g => g.type === gt.id);
                  if (!gls.length) return null;
                  const done2 = gls.filter(g => g.completed).length;
                  const prog = Math.round(done2 / gls.length * 100);
                  return (
                    <div key={gt.id} style={{ marginBottom:14 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, alignItems:"center" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                          <span style={{ fontSize:18 }}>{gt.icon}</span>
                          <span style={{ fontSize:13, color:"#ccc", fontWeight:700 }}>{gt.label}</span>
                          <span style={{ fontSize:10, color:"#333" }}>{gls.length} goals</span>
                        </div>
                        <span style={{ fontSize:12, color:gt.color, fontWeight:700 }}>{prog}% done</span>
                      </div>
                      <div style={{ background:"#1a1a2e", borderRadius:99, height:8, overflow:"hidden" }}>
                        <div style={{ height:"100%", background:gt.color, borderRadius:99, width:`${prog}%`, transition:"width 1.2s", boxShadow:`0 0 10px ${gt.color}66` }}/>
                      </div>
                      <div style={{ display:"flex", gap:8, marginTop:4, flexWrap:"wrap" }}>
                        {gls.slice(0, 4).map(g => {
                          const u = getUrgency(g.endDate, g.startDate);
                          return (
                            <div key={g.id} style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:g.completed?"#10b98122":u.color+"22", color:g.completed?"#10b981":u.color, border:`1px solid ${g.completed?"#10b98144":u.color+"44"}`, fontWeight:700 }}>
                              {g.title.slice(0, 16)}{g.completed?" ✓":""}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI Insights */}
              <div style={{ background:"linear-gradient(135deg,#1a1530,#0d1f18)", border:"1px solid #6366f133", borderRadius:18, padding:22 }}>
                <div style={{ fontSize:15, fontWeight:800, color:"#a5b4fc", marginBottom:14, fontFamily:"'Syne',sans-serif" }}>✨ AI Productivity Insights</div>
                {[
                  rate >= 80 ? `🌟 Outstanding! ${rate}% completion rate. You're in the top tier of productivity.`
                             : rate >= 50 ? `💪 Good progress! ${rate}% completion. Push to 80% by finishing ${Math.max(0,Math.ceil(tasks.length*.8)-done.length)} more tasks.`
                             : `📈 Focus on finishing existing tasks before adding new ones. Start with the 3 most urgent.`,
                  overdueCount > 0 ? `🚨 ${overdueCount} overdue task${overdueCount>1?"s":""} need immediate attention. Schedule a "catch-up" block today.`
                                   : `✅ No overdue tasks! Your deadline management is excellent.`,
                  totalTimeMin > 0 ? `⏱ You've planned ${Math.round(totalTimeMin/60)} hours of work. ${Math.round(doneTimeMin/totalTimeMin*100)}% delivered. ${doneTimeMin/totalTimeMin < .5 ? "Complete more to increase your delivery rate." : "Great execution!"}` : null,
                  goals.filter(g => !g.completed && daysBetween(today, g.endDate) <= 7 && daysBetween(today, g.endDate) >= 0).length > 0
                    ? `⚠️ ${goals.filter(g=>!g.completed&&daysBetween(today,g.endDate)<=7&&daysBetween(today,g.endDate)>=0).length} goal(s) due within 7 days. Review in the Goals tab.` : null,
                  `🎯 You have ${goals.filter(g=>g.type==="long_term"&&!g.completed).length} long-term and ${goals.filter(g=>g.type==="short_term"&&!g.completed).length} short-term active goals. Balance daily tasks with goal-aligned work.`,
                ].filter(Boolean).map((tip, i) => (
                  <div key={i} style={{ padding:"12px 16px", background:"#0f0f1a", borderRadius:12, marginBottom:8, fontSize:13, color:"#aaa", lineHeight:1.6, borderLeft:"3px solid #6366f133" }}>{tip}</div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* FABs */}
      <div style={{ position:"fixed", bottom:24, right:24, display:"flex", flexDirection:"column", gap:10, zIndex:100 }}>
        {view === "goals" && (
          <button onClick={() => { setEditGoal(null); setShowGoalForm(true); }}
            style={{ width:52, height:52, borderRadius:"50%", border:"none", background:"linear-gradient(135deg,#a855f7,#7c3aed)", color:"#fff", fontSize:22, cursor:"pointer", boxShadow:"0 6px 28px #a855f755", display:"flex", alignItems:"center", justifyContent:"center" }}>
            🎯
          </button>
        )}
        <button onClick={() => { setEditTask(null); setShowTaskForm(true); }}
          style={{ width:56, height:56, borderRadius:"50%", border:"none", background:"linear-gradient(135deg,#6366f1,#a855f7)", color:"#fff", fontSize:28, cursor:"pointer", boxShadow:"0 8px 32px #6366f155", display:"flex", alignItems:"center", justifyContent:"center", animation:"glow 3s infinite" }}>
          +
        </button>
      </div>
    </>
  );
}
